import { Router, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { newsletterSubscribers } from "@workspace/db/schema";
import { eq, ilike, desc } from "drizzle-orm";
import { Resend } from "resend";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

const subscribeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many subscription attempts. Please try again later." },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM_NAME  = "BeAware Cybersecurity";
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";
const FROM       = `${FROM_NAME} <${FROM_EMAIL}>`;

function siteBase(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0]?.trim();
  return domain ? `https://${domain}` : "https://example.com";
}

function unsubscribeUrl(token: string): string {
  return `${siteBase()}/api/newsletter/unsubscribe?token=${token}`;
}

function welcomeHtml(unsubUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 0">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">

        <!-- Header -->
        <tr>
          <td style="background:#0F4C81;padding:28px 36px;border-radius:12px 12px 0 0">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <span style="color:#fff;font-size:20px;font-weight:700;letter-spacing:-0.3px">BeAware</span>
                  <span style="color:#93c5fd;font-size:13px;margin-left:8px;letter-spacing:1.5px;text-transform:uppercase">Cybersecurity</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="background:#ffffff;padding:36px 36px 28px;border:1px solid #e2e8f0;border-top:none">
            <h2 style="margin:0 0 16px;font-size:22px;color:#0f172a">You're in! Welcome to BeAware</h2>
            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#334155">
              Thank you for subscribing to the <strong>BeAware Cybersecurity Newsletter</strong>.
              You'll receive practical tips, awareness content, and the latest cybersecurity news
              directly in your inbox — all in both Arabic and English.
            </p>
            <p style="margin:0 0 28px;font-size:15px;line-height:1.7;color:#334155">
              Your subscription is now active. Stay safe online!
            </p>

            <!-- Divider -->
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:0 0 20px">

            <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6">
              You're receiving this email because you subscribed at
              <a href="${siteBase()}" style="color:#0F4C81;text-decoration:none">our website</a>.
              If you no longer wish to receive these emails, you can
              <a href="${unsubUrl}" style="color:#0F4C81">unsubscribe here</a>.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;padding:16px 36px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px">
            <p style="margin:0;font-size:12px;color:#94a3b8;text-align:center">
              © ${new Date().getFullYear()} BeAware Cybersecurity · Saudi Arabia ·
              <a href="${siteBase()}" style="color:#94a3b8">BeAware</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

async function sendWelcomeEmail(to: string, token: string): Promise<void> {
  if (!resend) {
    console.warn("[newsletter] Resend not configured — skipping welcome email");
    return;
  }
  try {
    await resend.emails.send({
      from: FROM,
      to,
      subject: "Welcome to BeAware Newsletter",
      html: welcomeHtml(unsubscribeUrl(token)),
    });
  } catch (err) {
    console.warn("[newsletter] welcome email failed:", err);
  }
}

function unsubscribeConfirmationHtml(email: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Unsubscribed — BeAware</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #f1f5f9; font-family: Arial, Helvetica, sans-serif; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .card { background: #fff; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 480px; width: 90%; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,.06); }
    .header { background: #0F4C81; padding: 28px 36px; }
    .header-title { color: #fff; font-size: 20px; font-weight: 700; }
    .header-sub { color: #93c5fd; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; }
    .body { padding: 36px; }
    .icon { font-size: 40px; margin-bottom: 16px; }
    h2 { font-size: 20px; color: #0f172a; margin-bottom: 12px; }
    p { font-size: 14px; color: #64748b; line-height: 1.7; margin-bottom: 12px; }
    a.btn { display: inline-block; margin-top: 20px; padding: 12px 24px; background: #0F4C81; color: #fff; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="header-title">BeAware</div>
      <div class="header-sub">Cybersecurity</div>
    </div>
    <div class="body">
      <div class="icon">✅</div>
      <h2>You've been unsubscribed</h2>
      <p>The address <strong>${email}</strong> has been removed from the BeAware newsletter. You won't receive any further emails from us.</p>
      <p>Changed your mind? You can re-subscribe any time from the footer of our website.</p>
      <a class="btn" href="${siteBase()}">Back to BeAware</a>
    </div>
  </div>
</body>
</html>`;
}

// ── POST /newsletter/subscribe  (public) ────────────────────────────────────
router.post("/newsletter/subscribe", subscribeLimiter, async (req, res) => {
  try {
    const rawEmail  = (req.body as { email?: unknown })?.email;
    const rawSource = (req.body as { source?: unknown })?.source;

    if (typeof rawEmail !== "string") {
      return res.status(400).json({ error: "Email is required" });
    }
    if (rawEmail.length > 254) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }

    const source = (typeof rawSource === "string" ? rawSource : "footer").slice(0, 50);
    const normalised = rawEmail.trim().toLowerCase();

    if (!EMAIL_RE.test(normalised)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }

    const SUCCESS_BODY = { message: "Thank you — please check your inbox to confirm." };

    const existing = await db
      .select({ id: newsletterSubscribers.id, status: newsletterSubscribers.status })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, normalised))
      .limit(1);

    if (existing.length > 0) {
      if (existing[0].status === "unsubscribed") {
        const token = randomUUID();
        await db
          .update(newsletterSubscribers)
          .set({ status: "active", unsubscribedAt: null, subscribedAt: new Date(), unsubscribeToken: token })
          .where(eq(newsletterSubscribers.email, normalised));
        sendWelcomeEmail(normalised, token).catch(() => {});
      }
      return res.status(200).json(SUCCESS_BODY);
    }

    const token = randomUUID();
    await db.insert(newsletterSubscribers).values({
      email: normalised,
      source,
      status: "active",
      unsubscribeToken: token,
    });

    sendWelcomeEmail(normalised, token).catch(() => {});

    return res.status(201).json(SUCCESS_BODY);
  } catch (err) {
    console.error("[newsletter] subscribe error:", err);
    return res.status(500).json({ error: "Subscription failed. Please try again." });
  }
});

// ── GET /newsletter/unsubscribe?token=XYZ  (public, token-based) ─────────────
router.get("/newsletter/unsubscribe", async (req, res: Response) => {
  const token = (req.query.token as string | undefined)?.trim();

  if (!token) {
    return res.status(400).send("<h2>Invalid unsubscribe link — no token provided.</h2>");
  }

  try {
    const rows = await db
      .select({ id: newsletterSubscribers.id, email: newsletterSubscribers.email, status: newsletterSubscribers.status })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.unsubscribeToken, token))
      .limit(1);

    if (rows.length === 0) {
      return res.status(404).send(`
        <html><body style="font-family:sans-serif;text-align:center;padding:60px;color:#334155">
          <h2>Link not found</h2>
          <p>This unsubscribe link is invalid or has already been used.</p>
          <a href="${siteBase()}" style="color:#0F4C81">Return to BeAware</a>
        </body></html>
      `);
    }

    const sub = rows[0];

    if (sub.status !== "unsubscribed") {
      await db
        .update(newsletterSubscribers)
        .set({ status: "unsubscribed", unsubscribedAt: new Date() })
        .where(eq(newsletterSubscribers.unsubscribeToken, token));
    }

    return res.status(200).send(unsubscribeConfirmationHtml(sub.email));
  } catch (err) {
    console.error("[newsletter] unsubscribe by token error:", err);
    return res.status(500).send("<h2>Something went wrong. Please try again later.</h2>");
  }
});

// ── GET /newsletter/subscribers?q=search  (admin) ───────────────────────────
router.get("/newsletter/subscribers", requireAdmin, async (req, res) => {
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

// ── PATCH /newsletter/subscribers/:id/unsubscribe  (admin) ──────────────────
router.patch("/newsletter/subscribers/:id/unsubscribe", requireAdmin, async (req, res) => {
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

// ── PATCH /newsletter/subscribers/:id/resubscribe  (admin) ──────────────────
router.patch("/newsletter/subscribers/:id/resubscribe", requireAdmin, async (req, res) => {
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

// ── DELETE /newsletter/subscribers/:id  (admin) ──────────────────────────────
router.delete("/newsletter/subscribers/:id", requireAdmin, async (req, res) => {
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
