import { Router } from "express";
import { db } from "@workspace/db";
import {
  paymentsTable, paymentAuditLogTable,
  lmsCoursesTable, courseBookingsTable, lmsUserProgressTable,
  couponsTable, couponUsesTable, lmsCourseAccessRevocationsTable,
} from "@workspace/db/schema";
import { eq, and, or, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { getStripeClient, getStripePublishableKey } from "../stripe-client";
import { Resend } from "resend";
import { clerkClient } from "@clerk/express";
import { createNotification } from "./notifications";

// ── Feature flag ──────────────────────────────────────────────────────────────
// Set ENABLE_PAYMENTS=true in env (or change this line) to re-enable payments.
const PAYMENTS_ENABLED = process.env.ENABLE_PAYMENTS === "true";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";
const BASE_URL =
  process.env.SITE_URL ||
  (process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}/be-aware`
    : "https://beaware-cybersecurity.com");

const router = Router();

// ── GET /payments/publishable-key ─────────────────────────────────────────────
router.get("/payments/publishable-key", requireAuth, async (_req, res) => {
  if (!PAYMENTS_ENABLED) {
    console.log("[payments] Payments are disabled temporarily");
    return res.status(503).json({ error: "Payments are disabled temporarily" });
  }
  try {
    const key = await getStripePublishableKey();
    res.json({ publishableKey: key });
  } catch (err) {
    console.error("GET /payments/publishable-key", err);
    res.status(503).json({ error: "Stripe not configured" });
  }
});

// ── GET /payments/status/:type/:referenceId ───────────────────────────────────
router.get("/payments/status/:type/:referenceId", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const { type, referenceId } = req.params;
    const refId = parseInt(referenceId, 10);

    const [payment] = await db
      .select()
      .from(paymentsTable)
      .where(
        and(
          eq(paymentsTable.userId, userId),
          eq(paymentsTable.type, type),
          eq(paymentsTable.referenceId, refId),
          eq(paymentsTable.status, "completed"),
        )
      )
      .limit(1);

    // For LMS courses: revocation takes priority over payment status.
    // A completed payment does NOT grant access if a revocation record exists.
    if (payment && type === "lms_course") {
      const [revocation] = await db
        .select({ id: lmsCourseAccessRevocationsTable.id, reason: lmsCourseAccessRevocationsTable.reason })
        .from(lmsCourseAccessRevocationsTable)
        .where(
          and(
            eq(lmsCourseAccessRevocationsTable.userId, userId),
            eq(lmsCourseAccessRevocationsTable.courseId, refId),
          )
        )
        .limit(1);

      if (revocation) {
        return res.json({ paid: false, revoked: true, reason: revocation.reason ?? "access_revoked" });
      }
    }

    res.json({ paid: !!payment, revoked: false, payment: payment ?? null });
  } catch (err) {
    console.error("GET /payments/status", err);
    res.status(500).json({ error: "Failed to check payment status" });
  }
});

// ── POST /payments/create-session ─────────────────────────────────────────────
router.post("/payments/create-session", requireAuth, async (req, res) => {
  if (!PAYMENTS_ENABLED) {
    console.log("[payments] Payments are disabled temporarily — create-session blocked");
    return res.status(503).json({ error: "Payments are disabled temporarily" });
  }
  try {
    const userId = (req as any).userId as string;
    const {
      type,         // 'lms_course' | 'session' | 'framework_course'
      referenceId,  // lmsCourseId or sessionId or courseId
      parentCourseId, // for sessions: the courses.id
      amount,       // in smallest currency unit (original)
      currency = "sar",
      productName,
      productDescription,
      couponCode,   // optional discount code
      // for session bookings — stored in metadata to create booking on success
      name, email, phone, organization, notes,
    } = req.body as {
      type: string; referenceId: number; parentCourseId?: number;
      amount: number; currency?: string;
      productName: string; productDescription?: string;
      couponCode?: string;
      name?: string; email?: string; phone?: string; organization?: string; notes?: string;
    };

    if (!type || !referenceId || !amount || !productName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ── Coupon validation ──────────────────────────────────────────────────────
    let finalAmount = amount;
    let discountAmount = 0;
    let resolvedCouponId: number | null = null;

    if (couponCode) {
      const trimmedCode = couponCode.toUpperCase().trim();
      const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, trimmedCode)).limit(1);

      if (!coupon || !coupon.isActive) {
        return res.status(400).json({ error: "Invalid or inactive discount code" });
      }
      const now = new Date();
      if ((coupon.validFrom && now < coupon.validFrom) || (coupon.validTo && now > coupon.validTo)) {
        return res.status(400).json({ error: "Discount code is not valid at this time" });
      }
      if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
        return res.status(400).json({ error: "Discount code usage limit reached" });
      }
      const [userUsage] = await db
        .select({ cnt: sql<number>`count(*)::int` })
        .from(couponUsesTable)
        .where(and(eq(couponUsesTable.couponId, coupon.id), eq(couponUsesTable.userId, userId)));
      if ((userUsage?.cnt ?? 0) >= coupon.maxUsesPerUser) {
        return res.status(400).json({ error: "You have already used this discount code" });
      }

      if (coupon.discountType === "percentage") {
        discountAmount = Math.round((amount * coupon.value) / 100);
      } else {
        discountAmount = Math.min(coupon.value, amount);
      }
      finalAmount = Math.max(0, amount - discountAmount);
      resolvedCouponId = coupon.id;
    }

    // Check for existing pending/completed payment (idempotency)
    const [existing] = await db
      .select()
      .from(paymentsTable)
      .where(
        and(
          eq(paymentsTable.userId, userId),
          eq(paymentsTable.type, type),
          eq(paymentsTable.referenceId, referenceId),
          eq(paymentsTable.status, "completed"),
        )
      )
      .limit(1);

    if (existing) {
      return res.status(409).json({ error: "Already paid", payment: existing });
    }

    const stripe = await getStripeClient();

    // Create payment record first (pending) — store original + discount
    const [paymentRecord] = await db
      .insert(paymentsTable)
      .values({
        userId,
        type,
        referenceId,
        parentCourseId: parentCourseId ?? null,
        amount: finalAmount,
        currency: currency.toLowerCase(),
        status: "pending",
        couponCode: couponCode ? couponCode.toUpperCase().trim() : null,
        discountAmount,
        metadata: { name, email, phone, organization, notes, productName, originalAmount: amount },
      })
      .returning();

    // Stripe Checkout Session — always uses the discounted finalAmount
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: finalAmount,
            product_data: {
              name: productName,
              description: discountAmount > 0
                ? `${productDescription ?? ""} (Discount applied: ${discountAmount / 100} ${currency.toUpperCase()})`.trim()
                : (productDescription ?? ""),
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        paymentId: String(paymentRecord.id),
        userId,
        type,
        referenceId: String(referenceId),
        parentCourseId: String(parentCourseId ?? ""),
      },
      success_url: `${BASE_URL}/payment/success?payment_id=${paymentRecord.id}&type=${type}&ref=${referenceId}${parentCourseId ? `&courseId=${parentCourseId}` : ""}`,
      cancel_url:  `${BASE_URL}/payment/cancel`,
      client_reference_id: String(paymentRecord.id),
    });

    // Store Stripe session ID
    await db
      .update(paymentsTable)
      .set({ stripeSessionId: session.id, updatedAt: new Date() })
      .where(eq(paymentsTable.id, paymentRecord.id));

    await db.insert(paymentAuditLogTable).values({
      paymentId: paymentRecord.id,
      event: "checkout_session_created",
      stripeEventId: session.id,
      metadata: { sessionId: session.id, amount, currency },
    });

    res.json({ checkoutUrl: session.url, paymentId: paymentRecord.id });
  } catch (err) {
    console.error("POST /payments/create-session", err);
    res.status(500).json({ error: "Failed to create payment session" });
  }
});

// ── POST /payments/webhook ────────────────────────────────────────────────────
// Raw body required — registered before express.json() in app.ts
router.post("/payments/webhook", async (req, res) => {
  if (!PAYMENTS_ENABLED) {
    console.log("[payments] Payments disabled — webhook ignored");
    return res.json({ received: true });
  }
  let event: import("stripe").Stripe.Event;

  try {
    const stripe = await getStripeClient();
    const sig = req.headers["stripe-signature"] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    const rawBody = req.body instanceof Buffer ? req.body : Buffer.from(JSON.stringify(req.body));

    const isProduction = process.env.NODE_ENV === "production";

    if (webhookSecret && sig) {
      try {
        event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
      } catch (sigErr) {
        if (isProduction) {
          // In production: signature failure is a hard security rejection — never bypass
          console.error("[payments/webhook] Stripe signature verification FAILED in production — request rejected:", (sigErr as Error).message);
          return res.status(400).json({ error: "Webhook signature verification failed" });
        }
        // In development: Replit's proxy may modify raw body/headers — fall back to direct parse
        console.warn("[payments/webhook] Stripe sig verification failed (dev proxy env), parsing body directly:", (sigErr as Error).message);
        event = JSON.parse(rawBody.toString("utf-8")) as import("stripe").Stripe.Event;
      }
    } else if (isProduction) {
      // In production: webhook secret must be configured — reject unsigned requests
      console.error("[payments/webhook] Missing webhook secret or signature in production — request rejected");
      return res.status(400).json({ error: "Webhook not properly configured" });
    } else {
      event = JSON.parse(rawBody.toString("utf-8")) as import("stripe").Stripe.Event;
      console.warn("[payments/webhook] No webhook secret or signature header — parsing without verification (dev only)");
    }
  } catch (err) {
    console.error("[payments/webhook] Failed to parse webhook body:", err);
    return res.status(400).json({ error: "Webhook error" });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as import("stripe").Stripe.Checkout.Session;
      const paymentId = parseInt(session.metadata?.paymentId ?? "0", 10);
      const paymentIntentId = typeof session.payment_intent === "string"
        ? session.payment_intent
        : null;

      if (!paymentId) {
        return res.json({ received: true });
      }

      // Fetch payment record
      const [payment] = await db
        .select()
        .from(paymentsTable)
        .where(eq(paymentsTable.id, paymentId))
        .limit(1);

      if (!payment) {
        console.error(`Webhook: payment ${paymentId} not found`);
        return res.json({ received: true });
      }

      // Mark payment completed
      await db
        .update(paymentsTable)
        .set({
          status: "completed",
          stripePaymentIntentId: paymentIntentId,
          updatedAt: new Date(),
        })
        .where(eq(paymentsTable.id, paymentId));

      await db.insert(paymentAuditLogTable).values({
        paymentId,
        stripeEventId: event.id,
        event: "payment_completed",
        metadata: { paymentIntentId, amount: session.amount_total, currency: session.currency },
      });

      const meta = payment.metadata as Record<string, unknown>;

      // ── Handle session booking ────────────────────────────────────────────
      if (payment.type === "session") {
        const sessionId   = payment.referenceId;
        const courseId    = payment.parentCourseId;
        const name        = (meta.name as string) ?? "";
        const email       = (meta.email as string) ?? "";
        const phone       = (meta.phone as string) ?? "";
        const organization = (meta.organization as string) ?? "";
        const notes       = (meta.notes as string) ?? "";

        // Duplicate guard — idempotent webhook replay safety
        const [existingBooking] = await db
          .select({ id: courseBookingsTable.id })
          .from(courseBookingsTable)
          .where(
            and(
              eq(courseBookingsTable.userId, payment.userId),
              or(
                eq(courseBookingsTable.sessionId, sessionId),
                courseId ? eq(courseBookingsTable.courseId, courseId) : eq(courseBookingsTable.sessionId, sessionId),
              ),
            )
          )
          .limit(1);

        if (!existingBooking) {
          await db.insert(courseBookingsTable).values({
            sessionId,
            courseId:     courseId ?? 0,
            userId:       payment.userId,
            name, email, phone, organization, notes,
            status:       "confirmed",
          });
        }

        // In-app notification
        await createNotification({
          userId:    payment.userId,
          type:      "booking",
          title:     "Booking Confirmed",
          titleAr:   "تم تأكيد الحجز",
          message:   "Your session booking has been confirmed after payment.",
          messageAr: "تم تأكيد حجز جلستك بعد إتمام الدفع.",
        });

        // Confirmation email
        if (email) {
          await resend.emails.send({
            from:    FROM_EMAIL,
            to:      email,
            subject: "Session Booking Confirmed — BeAware",
            html: `<p>Hi ${name},</p><p>Your session booking has been confirmed. We'll send details shortly.</p>`,
          }).catch(console.error);
        }
      }

      // ── Handle Framework Awareness course content access ──────────────────
      if (payment.type === "framework_course") {
        await createNotification({
          userId:    payment.userId,
          type:      "learning",
          title:     "Course Content Unlocked",
          titleAr:   "تم فتح محتوى الدورة",
          message:   "Payment successful! You now have full access to all course content.",
          messageAr: "تم الدفع بنجاح! لديك الآن وصول كامل لجميع محتويات الدورة.",
        });

        try {
          const user = await clerkClient.users.getUser(payment.userId);
          const userEmail = user.emailAddresses[0]?.emailAddress;
          const userName  = [user.firstName, user.lastName].filter(Boolean).join(" ") || "Learner";
          const courseName = (meta.productName as string) ?? "course";
          if (userEmail) {
            await resend.emails.send({
              from:    FROM_EMAIL,
              to:      userEmail,
              subject: `Access Granted: ${courseName} — BeAware`,
              html:    `<p>Hi ${userName},</p><p>Payment confirmed! You now have full access to all content in <b>${courseName}</b>. Open the course on BeAware to start exploring videos, PDFs, and learning materials.</p>`,
            });
          }
        } catch { /* email is best-effort */ }
      }

      // ── Handle LMS course access ──────────────────────────────────────────
      if (payment.type === "lms_course") {
        const courseId = payment.referenceId;

        // Create or update user progress record (started state = access granted)
        const [existing] = await db
          .select()
          .from(lmsUserProgressTable)
          .where(and(
            eq(lmsUserProgressTable.userId, payment.userId),
            eq(lmsUserProgressTable.courseId, courseId),
          ))
          .limit(1);

        if (!existing) {
          await db.insert(lmsUserProgressTable).values({
            userId:        payment.userId,
            courseId,
            videoProgress: 0,
            quizAttempts:  0,
            lastScore:     null,
            passed:        false,
            startedAt:     new Date(),
          });
        }

        await createNotification({
          userId:    payment.userId,
          type:      "learning",
          title:     "Course Access Granted",
          titleAr:   "تم منح وصول الدورة",
          message:   "Payment successful! You now have full access to your course.",
          messageAr: "تم الدفع بنجاح! لديك الآن وصول كامل للدورة.",
        });

        // Confirmation email
        try {
          const user = await clerkClient.users.getUser(payment.userId);
          const userEmail = user.emailAddresses[0]?.emailAddress;
          const userName  = [user.firstName, user.lastName].filter(Boolean).join(" ") || "Learner";
          const courseName = (meta.productName as string) ?? "course";
          if (userEmail) {
            await resend.emails.send({
              from:    FROM_EMAIL,
              to:      userEmail,
              subject: `Access Granted: ${courseName} — BeAware`,
              html:    `<p>Hi ${userName},</p><p>Payment confirmed! You now have full access to <b>${courseName}</b>. Start learning at your own pace.</p>`,
            });
          }
        } catch { /* email is best-effort */ }
      }
    }

    if (event.type === "checkout.session.expired" || event.type === "payment_intent.payment_failed") {
      const obj = event.data.object as any;
      const paymentId = parseInt(obj.metadata?.paymentId ?? "0", 10);
      if (paymentId) {
        await db.update(paymentsTable)
          .set({ status: "failed", updatedAt: new Date() })
          .where(eq(paymentsTable.id, paymentId));
        await db.insert(paymentAuditLogTable).values({
          paymentId, stripeEventId: event.id, event: "payment_failed", metadata: {},
        });
      }
    }

    // ── Handle refund events ─────────────────────────────────────────────────
    if (event.type === "charge.refunded") {
      const charge = event.data.object as import("stripe").Stripe.Charge;
      const paymentIntentId = typeof charge.payment_intent === "string" ? charge.payment_intent : null;
      if (paymentIntentId) {
        const [payment] = await db.select().from(paymentsTable)
          .where(eq(paymentsTable.stripePaymentIntentId, paymentIntentId))
          .limit(1);

        if (payment && payment.status === "completed") {
          await db.update(paymentsTable)
            .set({ status: "refunded", updatedAt: new Date() })
            .where(eq(paymentsTable.id, payment.id));

          await db.insert(paymentAuditLogTable).values({
            paymentId: payment.id, stripeEventId: event.id,
            event: "payment_refunded",
            metadata: { amount: charge.amount_refunded, reason: charge.refunds?.data?.[0]?.reason ?? null },
          });

          // Auto-revoke course access — preserves history while blocking entry
          const courseId = payment.type === "framework_course" || payment.type === "lms_course"
            ? payment.referenceId
            : payment.parentCourseId;

          if (courseId) {
            const [existing] = await db.select().from(lmsCourseAccessRevocationsTable)
              .where(and(
                eq(lmsCourseAccessRevocationsTable.courseId, courseId),
                eq(lmsCourseAccessRevocationsTable.userId, payment.userId),
              )).limit(1);
            if (!existing) {
              await db.insert(lmsCourseAccessRevocationsTable).values({
                courseId, userId: payment.userId, paymentId: payment.id,
                revokedBy: "system", reason: "refunded",
              });
            }
          }

          // Notify user
          await createNotification({
            userId: payment.userId,
            type: "learning",
            title: "Refund Processed — Access Revoked",
            titleAr: "تمت معالجة الاسترداد — تم إلغاء الوصول",
            message: "Your payment has been refunded. Course access has been revoked. Your order history is preserved.",
            messageAr: "تم استرداد مبلغ الدفع. تم إلغاء الوصول إلى الدورة. يتم الاحتفاظ بسجل طلبك.",
          });

          console.log(`[payments/webhook] Refund processed: payment ${payment.id}, access revoked for course ${courseId}`);
        }
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error("Webhook processing error:", err);
    res.status(500).json({ error: "Webhook processing failed" });
  }
});

// ── POST /payments/admin/:id/refund — Admin manual refund (marks as refunded + revokes access) ──
router.post("/payments/admin/:id/refund", requireAdmin, async (req, res) => {
  try {
    const paymentId = parseInt(req.params.id, 10);
    const auth = (req as any).auth;
    const adminUserId = auth?.userId ?? "admin";

    const [payment] = await db.select().from(paymentsTable)
      .where(eq(paymentsTable.id, paymentId)).limit(1);

    if (!payment) return res.status(404).json({ error: "Payment not found" });
    if (payment.status === "refunded") return res.json({ message: "Already refunded" });
    if (payment.status !== "completed") return res.status(400).json({ error: "Only completed payments can be refunded" });

    // Update payment status
    await db.update(paymentsTable)
      .set({ status: "refunded", updatedAt: new Date() })
      .where(eq(paymentsTable.id, paymentId));

    // Audit log
    await db.insert(paymentAuditLogTable).values({
      paymentId, stripeEventId: null,
      event: "payment_refunded_manual",
      metadata: { adminUserId, reason: req.body?.reason ?? null },
    });

    // Revoke course access
    const courseId = payment.type === "framework_course" || payment.type === "lms_course"
      ? payment.referenceId
      : payment.parentCourseId;

    if (courseId) {
      const [existing] = await db.select().from(lmsCourseAccessRevocationsTable)
        .where(and(
          eq(lmsCourseAccessRevocationsTable.courseId, courseId),
          eq(lmsCourseAccessRevocationsTable.userId, payment.userId),
        )).limit(1);
      if (!existing) {
        await db.insert(lmsCourseAccessRevocationsTable).values({
          courseId, userId: payment.userId, paymentId,
          revokedBy: adminUserId, reason: "refunded",
        });
      }
    }

    // In-app notification
    await createNotification({
      userId: payment.userId,
      type: "learning",
      title: "Refund Processed — Access Revoked",
      titleAr: "تمت معالجة الاسترداد — تم إلغاء الوصول",
      message: "Your payment has been refunded. Course access has been revoked. Your order history is preserved.",
      messageAr: "تم استرداد مبلغ الدفع. تم إلغاء الوصول إلى الدورة. يتم الاحتفاظ بسجل طلبك.",
    });

    res.json({ message: "Payment marked as refunded, access revoked" });
  } catch (err) {
    console.error("POST /payments/admin/:id/refund", err);
    res.status(500).json({ error: "Failed to process refund" });
  }
});

// ── POST /payments/confirm/:paymentId ─────────────────────────────────────────
// Called from the payment-success page to synchronously verify & complete a
// payment before the user is redirected to the course. This avoids the race
// condition where the async Stripe webhook hasn't fired yet.
router.post("/payments/confirm/:paymentId", requireAuth, async (req, res) => {
  if (!PAYMENTS_ENABLED) {
    return res.json({ success: true, alreadyCompleted: true });
  }
  try {
    const userId    = (req as any).userId as string;
    const paymentId = parseInt(req.params.paymentId, 10);
    if (isNaN(paymentId)) return res.status(400).json({ error: "Invalid payment ID" });

    const [payment] = await db
      .select()
      .from(paymentsTable)
      .where(and(eq(paymentsTable.id, paymentId), eq(paymentsTable.userId, userId)))
      .limit(1);

    if (!payment) return res.status(404).json({ error: "Payment not found" });

    // Already completed by the webhook — nothing to do
    if (payment.status === "completed") {
      return res.json({ success: true, alreadyCompleted: true });
    }

    if (!payment.stripeSessionId) {
      return res.status(400).json({ error: "No Stripe session on record" });
    }

    // Verify with Stripe
    const stripe = await getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(payment.stripeSessionId);

    if (session.payment_status !== "paid" && session.status !== "complete") {
      return res.json({ success: false, stripeStatus: session.status });
    }

    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent : null;

    // Mark completed
    await db
      .update(paymentsTable)
      .set({ status: "completed", stripePaymentIntentId: paymentIntentId, updatedAt: new Date() })
      .where(eq(paymentsTable.id, paymentId));

    await db.insert(paymentAuditLogTable).values({
      paymentId,
      stripeEventId: `page_confirm_${payment.stripeSessionId}`,
      event: "payment_completed",
      metadata: { source: "success_page", paymentIntentId },
    });

    const meta = payment.metadata as Record<string, unknown>;

    // ── session: create booking record ────────────────────────────────────────
    if (payment.type === "session") {
      const sessionId    = payment.referenceId;
      const courseId     = payment.parentCourseId;
      const name         = (meta.name         as string) ?? "";
      const email        = (meta.email        as string) ?? "";
      const phone        = (meta.phone        as string) ?? "";
      const organization = (meta.organization as string) ?? "";
      const notes        = (meta.notes        as string) ?? "";

      const [existingBooking] = await db
        .select({ id: courseBookingsTable.id })
        .from(courseBookingsTable)
        .where(and(
          eq(courseBookingsTable.userId, payment.userId),
          courseId
            ? eq(courseBookingsTable.courseId, courseId)
            : eq(courseBookingsTable.sessionId, sessionId),
        ))
        .limit(1);

      if (!existingBooking) {
        await db.insert(courseBookingsTable).values({
          sessionId,
          courseId:     courseId ?? 0,
          userId:       payment.userId,
          name, email, phone, organization, notes,
          status:       "confirmed",
        });
      }
    }

    // ── lms_course: create user progress record ───────────────────────────────
    if (payment.type === "lms_course") {
      const courseId = payment.referenceId;
      const [existing] = await db
        .select()
        .from(lmsUserProgressTable)
        .where(and(
          eq(lmsUserProgressTable.userId, payment.userId),
          eq(lmsUserProgressTable.courseId, courseId),
        ))
        .limit(1);

      if (!existing) {
        await db.insert(lmsUserProgressTable).values({
          userId:        payment.userId,
          courseId,
          videoProgress: 0,
          quizAttempts:  0,
          lastScore:     null,
          passed:        false,
          startedAt:     new Date(),
        });
      }
    }

    // framework_course: access is granted by payment.status === "completed"
    // (getFrameworkAccess already checks for this — no extra table needed)

    // ── Record coupon usage if a coupon was applied ────────────────────────────
    if (payment.couponCode) {
      const [coupon] = await db.select({ id: couponsTable.id }).from(couponsTable)
        .where(eq(couponsTable.code, payment.couponCode)).limit(1);
      if (coupon) {
        const [alreadyUsed] = await db.select({ id: couponUsesTable.id }).from(couponUsesTable)
          .where(and(eq(couponUsesTable.couponId, coupon.id), eq(couponUsesTable.paymentId, paymentId))).limit(1);
        if (!alreadyUsed) {
          await db.insert(couponUsesTable).values({ couponId: coupon.id, userId: payment.userId, paymentId });
          await db.update(couponsTable)
            .set({ usedCount: sql`${couponsTable.usedCount} + 1`, updatedAt: new Date() })
            .where(eq(couponsTable.id, coupon.id));
        }
      }
    }

    return res.json({ success: true });
  } catch (err) {
    console.error("POST /payments/confirm", err);
    res.status(500).json({ error: "Failed to confirm payment" });
  }
});

// ── GET /payments/admin/all ─────────────────────────────────────────────────
// Returns all payment rows enriched with user metadata extracted from the JSONB
// metadata column (name, email, productName, originalAmount stored at checkout time).
router.get("/payments/admin/all", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(paymentsTable)
      .orderBy(paymentsTable.createdAt);

    const enriched = rows.map(row => {
      const meta = (row.metadata ?? {}) as Record<string, unknown>;
      return {
        ...row,
        userDisplayName: typeof meta.name  === "string" ? meta.name  : null,
        userEmail:       typeof meta.email === "string" ? meta.email : null,
        productName:     typeof meta.productName === "string" ? meta.productName : null,
        originalAmount:  typeof meta.originalAmount === "number" ? meta.originalAmount : null,
      };
    });

    res.json(enriched);
  } catch (err) {
    console.error("GET /payments/admin/all", err);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
});

// ── GET /payments/admin/audit-log ────────────────────────────────────────────
router.get("/payments/admin/audit-log", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(paymentAuditLogTable)
      .orderBy(paymentAuditLogTable.createdAt);
    res.json(rows);
  } catch (err) {
    console.error("GET /payments/admin/audit-log", err);
    res.status(500).json({ error: "Failed to fetch audit log" });
  }
});

export default router;
