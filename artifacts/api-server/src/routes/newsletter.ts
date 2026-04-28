import { Router } from "express";
import { db } from "@workspace/db";
import { newsletterSubscribers } from "@workspace/db/schema";
import { eq, ilike, or, desc } from "drizzle-orm";
import { Resend } from "resend";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM   = process.env.FROM_EMAIL ?? "onboarding@resend.dev";

async function sendWelcomeEmail(to: string) {
  if (!resend) return;
  try {
    await resend.emails.send({
      from: FROM,
      to,
      subject: "Welcome to BeAware Newsletter",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;color:#1e293b">
          <div style="background:#0F4C81;padding:28px 32px;border-radius:12px 12px 0 0">
            <h1 style="color:#fff;margin:0;font-size:22px">BeAware Cybersecurity</h1>
          </div>
          <div style="padding:28px 32px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px">
            <h2 style="margin-top:0">You're subscribed!</h2>
            <p>Thank you for joining the BeAware newsletter. You'll receive cybersecurity updates, tips, and awareness content directly in your inbox.</p>
            <p style="color:#64748b;font-size:13px">You can unsubscribe at any time by contacting us at info@beaware.sa</p>
          </div>
        </div>
      `,
    });
  } catch (err) {
    console.warn("[newsletter] welcome email failed:", err);
  }
}

// POST /newsletter/subscribe  (public)
router.post("/newsletter/subscribe", async (req, res) => {
  try {
    const { email, source = "footer" } = req.body as { email?: string; source?: string };

    if (!email || typeof email !== "string") {
      return res.status(400).json({ error: "Email is required" });
    }

    const normalised = email.trim().toLowerCase();

    if (!EMAIL_RE.test(normalised)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }

    const existing = await db
      .select({ id: newsletterSubscribers.id, status: newsletterSubscribers.status })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, normalised))
      .limit(1);

    if (existing.length > 0) {
      if (existing[0].status === "unsubscribed") {
        // Re-subscribe
        await db
          .update(newsletterSubscribers)
          .set({ status: "active", unsubscribedAt: null, subscribedAt: new Date() })
          .where(eq(newsletterSubscribers.email, normalised));
        return res.status(200).json({ message: "Successfully re-subscribed" });
      }
      return res.status(409).json({ error: "This email is already subscribed" });
    }

    await db.insert(newsletterSubscribers).values({ email: normalised, source, status: "active" });

    sendWelcomeEmail(normalised).catch(() => {});

    return res.status(201).json({ message: "Successfully subscribed" });
  } catch (err) {
    console.error("[newsletter] subscribe error:", err);
    return res.status(500).json({ error: "Subscription failed. Please try again." });
  }
});

// GET /newsletter/subscribers?q=search  (admin)
router.get("/newsletter/subscribers", async (req, res) => {
  try {
    const q = (req.query.q as string | undefined)?.trim();
    const rows = q
      ? await db
          .select()
          .from(newsletterSubscribers)
          .where(ilike(newsletterSubscribers.email, `%${q}%`))
          .orderBy(desc(newsletterSubscribers.subscribedAt))
      : await db
          .select()
          .from(newsletterSubscribers)
          .orderBy(desc(newsletterSubscribers.subscribedAt));
    return res.json(rows);
  } catch (err) {
    console.error("[newsletter] list error:", err);
    return res.status(500).json({ error: "Failed to fetch subscribers" });
  }
});

// PATCH /newsletter/subscribers/:id/unsubscribe  (admin)
router.patch("/newsletter/subscribers/:id/unsubscribe", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db
      .update(newsletterSubscribers)
      .set({ status: "unsubscribed", unsubscribedAt: new Date() })
      .where(eq(newsletterSubscribers.id, id));
    return res.json({ message: "Unsubscribed" });
  } catch (err) {
    console.error("[newsletter] unsubscribe error:", err);
    return res.status(500).json({ error: "Failed to unsubscribe" });
  }
});

// PATCH /newsletter/subscribers/:id/resubscribe  (admin)
router.patch("/newsletter/subscribers/:id/resubscribe", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db
      .update(newsletterSubscribers)
      .set({ status: "active", unsubscribedAt: null })
      .where(eq(newsletterSubscribers.id, id));
    return res.json({ message: "Re-subscribed" });
  } catch (err) {
    console.error("[newsletter] resubscribe error:", err);
    return res.status(500).json({ error: "Failed to resubscribe" });
  }
});

// DELETE /newsletter/subscribers/:id  (admin)
router.delete("/newsletter/subscribers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db
      .delete(newsletterSubscribers)
      .where(eq(newsletterSubscribers.id, id));
    return res.json({ message: "Deleted" });
  } catch (err) {
    console.error("[newsletter] delete error:", err);
    return res.status(500).json({ error: "Failed to delete subscriber" });
  }
});

export default router;
