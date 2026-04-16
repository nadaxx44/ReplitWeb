import { Router } from "express";
import { db } from "@workspace/db";
import { accountDeletionRequestsTable, deletionAuditLogTable } from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { eq } from "drizzle-orm";
import { createHash, randomInt } from "crypto";
import { Resend } from "resend";
import { clerkClient } from "@clerk/express";
import { createNotification } from "./notifications";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.FROM_EMAIL ?? "onboarding@resend.dev";

const OTP_EXPIRY_MINUTES   = 10;
const OTP_MAX_ATTEMPTS     = 5;
const RESEND_MAX_PER_HOUR  = 3;
const GRACE_PERIOD_DAYS    = 30;

// ── helpers ───────────────────────────────────────────────────────────────────
function hashOtp(otp: string): string {
  return createHash("sha256").update(otp).digest("hex");
}

function genOtp(): string {
  return String(randomInt(100000, 999999));
}

function addMinutes(d: Date, m: number): Date {
  return new Date(d.getTime() + m * 60 * 1000);
}

function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 24 * 60 * 60 * 1000);
}

async function audit(userId: string, event: string, metadata: Record<string, unknown> = {}) {
  await db.insert(deletionAuditLogTable).values({
    userId, event, metadata: JSON.stringify(metadata),
  }).catch(e => console.error("Deletion audit log failed:", e));
}

async function sendEmail(to: string, subject: string, html: string) {
  await resend.emails.send({ from: FROM, to, subject, html }).catch(e => {
    console.error("Email send error:", e);
  });
}

// ── Email templates ───────────────────────────────────────────────────────────
function otpEmailHtml(otp: string, name: string): string {
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #e2e8f0;padding:32px;">
      <div style="text-align:center;margin-bottom:24px;">
        <div style="width:56px;height:56px;background:#FEF2F2;border-radius:12px;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;">
          <span style="font-size:28px;">🔐</span>
        </div>
        <h1 style="margin:0;font-size:22px;color:#1e293b;">Account Deletion Request</h1>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Hello <strong>${name}</strong>,</p>
      <p style="color:#475569;font-size:14px;line-height:1.6;">We received a request to delete your BeAware account. To confirm this action, please enter the verification code below:</p>
      <div style="background:#F8FAFC;border:2px dashed #CBD5E1;border-radius:10px;padding:20px;text-align:center;margin:24px 0;">
        <p style="margin:0 0 4px;font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Verification Code</p>
        <p style="margin:0;font-size:40px;font-weight:800;letter-spacing:12px;color:#0F4C81;">${otp}</p>
        <p style="margin:8px 0 0;font-size:11px;color:#94a3b8;">Expires in 10 minutes</p>
      </div>
      <p style="color:#475569;font-size:13px;line-height:1.6;background:#FFF7ED;border-left:3px solid #F97316;padding:12px;border-radius:6px;">
        <strong>⚠ Important:</strong> If you did not request account deletion, please ignore this email and make sure your account is secure. Your account will NOT be deleted unless you enter this code.
      </p>
      <p style="color:#94a3b8;font-size:12px;margin-top:24px;text-align:center;">This code is valid for 10 minutes and can only be used once.</p>
    </div>`;
}

function gracePeriodEmailHtml(name: string, endDate: Date): string {
  const dateStr = endDate.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #e2e8f0;padding:32px;">
      <div style="text-align:center;margin-bottom:24px;">
        <span style="font-size:48px;">⏳</span>
        <h1 style="margin:12px 0 0;font-size:22px;color:#1e293b;">Account Scheduled for Deletion</h1>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Hello <strong>${name}</strong>,</p>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Your account deletion has been confirmed. Your account is now in a <strong>30-day grace period</strong> and is scheduled for <strong>permanent deletion on ${dateStr}</strong>.</p>
      <div style="background:#F0FDF4;border:1px solid #86EFAC;border-radius:8px;padding:16px;margin:20px 0;">
        <p style="margin:0;color:#166534;font-size:13px;"><strong>✅ You can still restore your account</strong><br/>Sign in at any time before ${dateStr} and click "Restore Account" to cancel the deletion.</p>
      </div>
      <p style="color:#475569;font-size:13px;line-height:1.6;">During the grace period:</p>
      <ul style="color:#475569;font-size:13px;line-height:2;">
        <li>Your data is preserved but your account is restricted</li>
        <li>You can log in to restore your account</li>
        <li>After ${dateStr}, all data will be permanently deleted</li>
      </ul>
      <p style="color:#94a3b8;font-size:12px;margin-top:24px;text-align:center;">BeAware Cybersecurity Platform</p>
    </div>`;
}

function reminderEmailHtml(name: string, endDate: Date, daysLeft: number): string {
  const dateStr = endDate.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #e2e8f0;padding:32px;">
      <div style="text-align:center;margin-bottom:24px;">
        <span style="font-size:48px;">⚠️</span>
        <h1 style="margin:12px 0 0;font-size:22px;color:#1e293b;">Account Deletion Reminder</h1>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Hello <strong>${name}</strong>,</p>
      <p style="color:#475569;font-size:14px;line-height:1.6;">This is a reminder that your BeAware account is scheduled for <strong>permanent deletion in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}</strong> on <strong>${dateStr}</strong>.</p>
      <p style="color:#475569;font-size:13px;line-height:1.6;background:#FFF7ED;border-left:3px solid #F97316;padding:12px;border-radius:6px;">
        If you changed your mind, sign in now and click <strong>"Restore Account"</strong> to cancel the deletion before it's too late.
      </p>
      <p style="color:#94a3b8;font-size:12px;margin-top:24px;text-align:center;">BeAware Cybersecurity Platform</p>
    </div>`;
}

function restoredEmailHtml(name: string): string {
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #e2e8f0;padding:32px;">
      <div style="text-align:center;margin-bottom:24px;">
        <span style="font-size:48px;">✅</span>
        <h1 style="margin:12px 0 0;font-size:22px;color:#166534;">Account Restored</h1>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Hello <strong>${name}</strong>,</p>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Great news — your account deletion has been <strong>successfully cancelled</strong>. Your BeAware account has been fully restored and all your data is intact.</p>
      <div style="background:#F0FDF4;border:1px solid #86EFAC;border-radius:8px;padding:16px;margin:20px 0;">
        <p style="margin:0;color:#166534;font-size:13px;font-weight:600;">Your account is fully active again. Welcome back!</p>
      </div>
      <p style="color:#94a3b8;font-size:12px;margin-top:24px;text-align:center;">BeAware Cybersecurity Platform</p>
    </div>`;
}

function deletedEmailHtml(name: string): string {
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #e2e8f0;padding:32px;">
      <div style="text-align:center;margin-bottom:24px;">
        <span style="font-size:48px;">🗑</span>
        <h1 style="margin:12px 0 0;font-size:22px;color:#1e293b;">Account Permanently Deleted</h1>
      </div>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Hello <strong>${name}</strong>,</p>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Your BeAware account has been <strong>permanently deleted</strong>. All your personal data, activity history, and certificates have been removed from our systems.</p>
      <p style="color:#475569;font-size:13px;line-height:1.6;">We're sorry to see you go. If you ever wish to return, you're always welcome to create a new account.</p>
      <p style="color:#94a3b8;font-size:12px;margin-top:24px;text-align:center;">Thank you for using BeAware Cybersecurity Platform.</p>
    </div>`;
}

// ── Permanent deletion helper ─────────────────────────────────────────────────
async function executePermanentDeletion(row: typeof accountDeletionRequestsTable.$inferSelect) {
  try {
    await sendEmail(
      row.email,
      "Your BeAware Account Has Been Permanently Deleted",
      deletedEmailHtml(row.email.split("@")[0]),
    );
  } catch { /* best effort */ }
  try {
    await clerkClient.users.deleteUser(row.userId);
  } catch (e) {
    console.error("Clerk user delete failed:", e);
  }
  await db
    .update(accountDeletionRequestsTable)
    .set({ status: "completed", completedAt: new Date() })
    .where(eq(accountDeletionRequestsTable.userId, row.userId));
  await audit(row.userId, "deletion_completed", { email: row.email });
}

// ─────────────────────────────────────────────────────────────────────────────
const router = Router();

// GET /account-deletion/status
router.get("/account-deletion/status", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const [row] = await db
      .select()
      .from(accountDeletionRequestsTable)
      .where(eq(accountDeletionRequestsTable.userId, userId));

    if (!row) {
      res.json({ status: null });
      return;
    }

    // Check if grace period has expired → trigger permanent deletion
    if (
      row.status === "grace_period" &&
      row.gracePeriodEndsAt &&
      new Date() > row.gracePeriodEndsAt
    ) {
      await executePermanentDeletion(row);
      res.json({ status: "completed", completedAt: new Date().toISOString() });
      return;
    }

    res.json({
      status: row.status,
      gracePeriodEndsAt: row.gracePeriodEndsAt?.toISOString() ?? null,
      requestedAt: row.requestedAt.toISOString(),
      cancelledAt: row.cancelledAt?.toISOString() ?? null,
    });
  } catch (err) {
    console.error("GET /account-deletion/status error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /account-deletion/request — initiate deletion, generate + send OTP
router.post("/account-deletion/request", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const ip = req.ip ?? "unknown";

    // Load Clerk user for email
    const clerkUser = await clerkClient.users.getUser(userId);
    const email = clerkUser.emailAddresses[0]?.emailAddress;
    const name = clerkUser.firstName || email?.split("@")[0] || "User";
    if (!email) {
      res.status(400).json({ error: "No email address on file" });
      return;
    }

    // Check if there is already an active grace_period request
    const [existing] = await db
      .select()
      .from(accountDeletionRequestsTable)
      .where(eq(accountDeletionRequestsTable.userId, userId));

    if (existing?.status === "grace_period") {
      res.status(409).json({ error: "Account is already scheduled for deletion", status: "grace_period" });
      return;
    }

    // Generate OTP
    const otp = genOtp();
    const otpHash = hashOtp(otp);
    const otpExpiry = addMinutes(new Date(), OTP_EXPIRY_MINUTES);
    const now = new Date();

    if (existing) {
      // Re-request: reset OTP
      await db.update(accountDeletionRequestsTable).set({
        email,
        status: "pending_otp",
        otpHash,
        otpExpiry,
        otpAttempts: 0,
        resendCount: 0,
        lastResendAt: now,
        gracePeriodEndsAt: null,
        cancelledAt: null,
        cancelReason: null,
        completedAt: null,
        requestedAt: now,
        ipAddress: ip,
      }).where(eq(accountDeletionRequestsTable.userId, userId));
    } else {
      await db.insert(accountDeletionRequestsTable).values({
        userId, email,
        status: "pending_otp",
        otpHash, otpExpiry,
        otpAttempts: 0,
        resendCount: 0,
        lastResendAt: now,
        requestedAt: now,
        ipAddress: ip,
      });
    }

    await sendEmail(email, "BeAware Account Deletion — Verification Code", otpEmailHtml(otp, name));
    await audit(userId, "deletion_requested", { email, ip });
    await createNotification({
      userId,
      type: "account",
      title: "Account Deletion Requested",
      titleAr: "تم طلب حذف الحساب",
      message: "A deletion verification code was sent to your email. Enter the code to confirm.",
      messageAr: "تم إرسال رمز التحقق لحذف حسابك إلى بريدك الإلكتروني.",
      link: "/profile",
    }).catch(() => {});

    res.json({ ok: true, email: email.replace(/(.{2})(.*)(@.*)/, "$1***$3") });
  } catch (err) {
    console.error("POST /account-deletion/request error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /account-deletion/verify-otp — verify OTP, start grace period
router.post("/account-deletion/verify-otp", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const { otp } = req.body as { otp: string };

    if (!otp || typeof otp !== "string") {
      res.status(400).json({ error: "OTP is required" });
      return;
    }

    const [row] = await db
      .select()
      .from(accountDeletionRequestsTable)
      .where(eq(accountDeletionRequestsTable.userId, userId));

    if (!row || row.status !== "pending_otp") {
      res.status(400).json({ error: "No pending deletion request found" });
      return;
    }

    // Check max attempts
    if (row.otpAttempts >= OTP_MAX_ATTEMPTS) {
      res.status(429).json({
        error: "Maximum verification attempts reached. Please request a new code.",
        code: "MAX_ATTEMPTS",
      });
      return;
    }

    // Check expiry
    if (!row.otpExpiry || new Date() > row.otpExpiry) {
      res.status(400).json({ error: "Verification code has expired. Please request a new one.", code: "EXPIRED" });
      return;
    }

    const inputHash = hashOtp(otp.trim());
    if (inputHash !== row.otpHash) {
      const newAttempts = row.otpAttempts + 1;
      await db.update(accountDeletionRequestsTable)
        .set({ otpAttempts: newAttempts })
        .where(eq(accountDeletionRequestsTable.userId, userId));
      await audit(userId, "otp_failed", { attempts: newAttempts });
      const remaining = OTP_MAX_ATTEMPTS - newAttempts;
      res.status(400).json({
        error: remaining > 0
          ? `Incorrect code. ${remaining} attempt${remaining !== 1 ? "s" : ""} remaining.`
          : "Maximum attempts reached. Please request a new code.",
        remaining,
      });
      return;
    }

    // OTP correct — start grace period
    const gracePeriodEndsAt = addDays(new Date(), GRACE_PERIOD_DAYS);
    await db.update(accountDeletionRequestsTable).set({
      status: "grace_period",
      otpHash: null,
      otpExpiry: null,
      otpAttempts: 0,
      gracePeriodEndsAt,
    }).where(eq(accountDeletionRequestsTable.userId, userId));

    // Load user info for emails
    const clerkUser = await clerkClient.users.getUser(userId).catch(() => null);
    const email = row.email;
    const name = clerkUser?.firstName || email.split("@")[0] || "User";

    await sendEmail(
      email,
      "Your BeAware Account Is Scheduled for Deletion",
      gracePeriodEmailHtml(name, gracePeriodEndsAt),
    );

    await audit(userId, "otp_verified", { gracePeriodEndsAt: gracePeriodEndsAt.toISOString() });

    await createNotification({
      userId,
      type: "account",
      title: "Account Scheduled for Deletion",
      titleAr: "تم جدولة حذف الحساب",
      message: `Your account will be permanently deleted on ${gracePeriodEndsAt.toLocaleDateString("en-GB")}. Sign in before then to restore it.`,
      messageAr: `سيتم حذف حسابك نهائياً في ${gracePeriodEndsAt.toLocaleDateString("ar-SA")}. سجّل دخولك قبل ذلك لاستعادته.`,
      link: "/profile",
    }).catch(() => {});

    res.json({
      ok: true,
      gracePeriodEndsAt: gracePeriodEndsAt.toISOString(),
    });
  } catch (err) {
    console.error("POST /account-deletion/verify-otp error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /account-deletion/resend-otp — resend OTP (rate-limited)
router.post("/account-deletion/resend-otp", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;

    const [row] = await db
      .select()
      .from(accountDeletionRequestsTable)
      .where(eq(accountDeletionRequestsTable.userId, userId));

    if (!row || row.status !== "pending_otp") {
      res.status(400).json({ error: "No pending deletion request found" });
      return;
    }

    // Rate limit: max 3 resends per hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    if (row.resendCount >= RESEND_MAX_PER_HOUR && row.lastResendAt && row.lastResendAt > oneHourAgo) {
      const retryAfter = new Date(row.lastResendAt.getTime() + 60 * 60 * 1000);
      res.status(429).json({
        error: `Too many resend requests. Please wait until ${retryAfter.toLocaleTimeString()}.`,
        code: "RATE_LIMIT",
      });
      return;
    }

    // Reset count if window expired
    const newResendCount = row.lastResendAt && row.lastResendAt <= oneHourAgo ? 1 : row.resendCount + 1;

    const otp = genOtp();
    const otpHash = hashOtp(otp);
    const otpExpiry = addMinutes(new Date(), OTP_EXPIRY_MINUTES);
    const now = new Date();

    await db.update(accountDeletionRequestsTable).set({
      otpHash, otpExpiry,
      otpAttempts: 0,
      resendCount: newResendCount,
      lastResendAt: now,
    }).where(eq(accountDeletionRequestsTable.userId, userId));

    const clerkUser = await clerkClient.users.getUser(userId).catch(() => null);
    const name = clerkUser?.firstName || row.email.split("@")[0] || "User";

    await sendEmail(row.email, "BeAware Account Deletion — New Verification Code", otpEmailHtml(otp, name));
    await audit(userId, "otp_resent", { resendCount: newResendCount });

    res.json({ ok: true, email: row.email.replace(/(.{2})(.*)(@.*)/, "$1***$3") });
  } catch (err) {
    console.error("POST /account-deletion/resend-otp error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /account-deletion/cancel — cancel during grace period
router.post("/account-deletion/cancel", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const { reason } = req.body as { reason?: string };

    const [row] = await db
      .select()
      .from(accountDeletionRequestsTable)
      .where(eq(accountDeletionRequestsTable.userId, userId));

    if (!row || (row.status !== "grace_period" && row.status !== "pending_otp")) {
      res.status(400).json({ error: "No active deletion request found" });
      return;
    }

    const now = new Date();
    await db.update(accountDeletionRequestsTable).set({
      status: "cancelled",
      cancelledAt: now,
      cancelReason: reason ?? "User requested cancellation",
    }).where(eq(accountDeletionRequestsTable.userId, userId));

    const clerkUser = await clerkClient.users.getUser(userId).catch(() => null);
    const name = clerkUser?.firstName || row.email.split("@")[0] || "User";

    await sendEmail(row.email, "Your BeAware Account Has Been Restored", restoredEmailHtml(name));
    await audit(userId, "deletion_cancelled", { reason: reason ?? "user_request" });

    await createNotification({
      userId,
      type: "account",
      title: "Account Deletion Cancelled",
      titleAr: "تم إلغاء حذف الحساب",
      message: "Your account has been fully restored. Welcome back!",
      messageAr: "تمت استعادة حسابك بالكامل. مرحباً بعودتك!",
      link: "/profile",
    }).catch(() => {});

    res.json({ ok: true });
  } catch (err) {
    console.error("POST /account-deletion/cancel error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
