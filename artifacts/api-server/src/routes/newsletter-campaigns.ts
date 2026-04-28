import { Router } from "express";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { newsletterCampaigns, newsletterSubscribers } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { Resend } from "resend";

const router = Router();

const resend     = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM_NAME  = "BeAware Cybersecurity";
const FROM_EMAIL = "noreply@beaware.sa";
const FROM       = `${FROM_NAME} <${FROM_EMAIL}>`;
const BATCH_SIZE = 50;
const BATCH_DELAY_MS = 600;

function siteBase(): string {
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0]?.trim();
  return domain ? `https://${domain}` : (process.env.SITE_URL ?? "https://beaware.sa");
}

function buildCampaignHtml(contentHtml: string, unsubToken: string): string {
  const unsubUrl = `${siteBase()}/api/newsletter/unsubscribe?token=${unsubToken}`;
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 0">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%">

        <!-- Header -->
        <tr>
          <td style="background:#0F4C81;padding:24px 36px;border-radius:12px 12px 0 0">
            <span style="color:#fff;font-size:20px;font-weight:700;letter-spacing:-0.3px">BeAware</span>
            <span style="color:#93c5fd;font-size:12px;margin-left:8px;letter-spacing:1.5px;text-transform:uppercase">Cybersecurity</span>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="background:#ffffff;padding:36px;border:1px solid #e2e8f0;border-top:none">
            ${contentHtml}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;padding:16px 36px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px">
            <p style="margin:0;font-size:12px;color:#94a3b8;text-align:center;line-height:1.7">
              You are receiving this email because you subscribed to BeAware.<br>
              <a href="${unsubUrl}" style="color:#0F4C81">Unsubscribe</a> ·
              © ${new Date().getFullYear()} BeAware Cybersecurity · Saudi Arabia ·
              <a href="https://beaware.sa" style="color:#94a3b8">beaware.sa</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ── GET /newsletter/campaigns ──────────────────────────────────────────────
router.get("/newsletter/campaigns", async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(newsletterCampaigns)
      .orderBy(desc(newsletterCampaigns.createdAt));
    return res.json(rows);
  } catch (err) {
    console.error("[campaigns] list error:", err);
    return res.status(500).json({ error: "Failed to fetch campaigns" });
  }
});

// ── POST /newsletter/campaigns  (create draft) ─────────────────────────────
router.post("/newsletter/campaigns", async (req, res) => {
  try {
    const { subject, contentHtml } = req.body as { subject?: string; contentHtml?: string };
    if (!subject?.trim())     return res.status(400).json({ error: "Subject is required" });
    if (!contentHtml?.trim()) return res.status(400).json({ error: "Content is required" });

    const [row] = await db
      .insert(newsletterCampaigns)
      .values({ subject: subject.trim(), contentHtml: contentHtml.trim(), status: "draft" })
      .returning();

    return res.status(201).json(row);
  } catch (err) {
    console.error("[campaigns] create error:", err);
    return res.status(500).json({ error: "Failed to create campaign" });
  }
});

// ── DELETE /newsletter/campaigns/:id  (delete draft) ──────────────────────
router.delete("/newsletter/campaigns/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const rows = await db
      .select({ status: newsletterCampaigns.status })
      .from(newsletterCampaigns)
      .where(eq(newsletterCampaigns.id, id))
      .limit(1);

    if (rows.length === 0) return res.status(404).json({ error: "Campaign not found" });
    if (rows[0].status === "sent") return res.status(409).json({ error: "Cannot delete a sent campaign" });

    await db.delete(newsletterCampaigns).where(eq(newsletterCampaigns.id, id));
    return res.json({ message: "Deleted" });
  } catch (err) {
    console.error("[campaigns] delete error:", err);
    return res.status(500).json({ error: "Failed to delete campaign" });
  }
});

// ── POST /newsletter/campaigns/:id/test  (test email to one address) ───────
router.post("/newsletter/campaigns/:id/test", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const { testEmail } = req.body as { testEmail?: string };
  if (!testEmail?.trim()) return res.status(400).json({ error: "testEmail is required" });

  if (!resend) return res.status(503).json({ error: "Resend not configured" });

  try {
    const rows = await db
      .select()
      .from(newsletterCampaigns)
      .where(eq(newsletterCampaigns.id, id))
      .limit(1);

    if (rows.length === 0) return res.status(404).json({ error: "Campaign not found" });
    const campaign = rows[0];

    const fakeToken = randomUUID();
    await resend.emails.send({
      from: FROM,
      to: testEmail.trim(),
      subject: `[TEST] ${campaign.subject}`,
      html: buildCampaignHtml(campaign.contentHtml, fakeToken),
    });

    return res.json({ message: `Test email sent to ${testEmail.trim()}` });
  } catch (err) {
    console.error("[campaigns] test email error:", err);
    return res.status(500).json({ error: "Failed to send test email" });
  }
});

// ── POST /newsletter/campaigns/:id/send  (send to all active subscribers) ──
router.post("/newsletter/campaigns/:id/send", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  if (!resend) return res.status(503).json({ error: "Resend not configured — RESEND_API_KEY missing" });

  try {
    const [campaign] = await db
      .select()
      .from(newsletterCampaigns)
      .where(eq(newsletterCampaigns.id, id))
      .limit(1);

    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    if (campaign.status === "sent") return res.status(409).json({ error: "Campaign already sent" });

    const subscribers = await db
      .select({ email: newsletterSubscribers.email, token: newsletterSubscribers.unsubscribeToken })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.status, "active"));

    if (subscribers.length === 0) {
      return res.status(400).json({ error: "No active subscribers to send to" });
    }

    // Fire-and-forget batched send (response returned immediately)
    res.json({
      message: "Campaign sending started",
      totalRecipients: subscribers.length,
    });

    let totalSent = 0;

    for (let i = 0; i < subscribers.length; i += BATCH_SIZE) {
      const batch = subscribers.slice(i, i + BATCH_SIZE);
      const emails = batch.map(sub => ({
        from: FROM,
        to: sub.email,
        subject: campaign.subject,
        html: buildCampaignHtml(campaign.contentHtml, sub.token ?? randomUUID()),
      }));

      try {
        await resend.batch.send(emails);
        totalSent += batch.length;
      } catch (batchErr) {
        console.error(`[campaigns] batch ${i / BATCH_SIZE + 1} failed:`, batchErr);
      }

      if (i + BATCH_SIZE < subscribers.length) {
        await sleep(BATCH_DELAY_MS);
      }
    }

    await db
      .update(newsletterCampaigns)
      .set({ status: "sent", sentAt: new Date(), sentCount: totalSent })
      .where(eq(newsletterCampaigns.id, id));

    console.log(`[campaigns] campaign #${id} sent to ${totalSent}/${subscribers.length} subscribers`);
  } catch (err) {
    console.error("[campaigns] send error:", err);
  }
});

export default router;
