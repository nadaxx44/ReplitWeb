import { Router } from "express";
import { db } from "@workspace/db";
import { newsletterSubscribers } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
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

// POST /newsletter/subscribe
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
      .select({ id: newsletterSubscribers.id })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, normalised))
      .limit(1);

    if (existing.length > 0) {
      return res.status(409).json({ error: "This email is already subscribed" });
    }

    await db.insert(newsletterSubscribers).values({ email: normalised, source });

    sendWelcomeEmail(normalised).catch(() => {});

    return res.status(201).json({ message: "Successfully subscribed" });
  } catch (err) {
    console.error("[newsletter] subscribe error:", err);
    return res.status(500).json({ error: "Subscription failed. Please try again." });
  }
});

// GET /newsletter/subscribers  (admin only — auth checked by role middleware upstream)
router.get("/newsletter/subscribers", async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(newsletterSubscribers)
      .orderBy(newsletterSubscribers.subscribedAt);
    return res.json(rows);
  } catch (err) {
    console.error("[newsletter] list error:", err);
    return res.status(500).json({ error: "Failed to fetch subscribers" });
  }
});

export default router;
