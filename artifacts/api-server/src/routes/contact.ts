import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { Resend } from "resend";
import { db } from "@workspace/db";
import { contactSubmissions } from "@workspace/db/schema";

const router = Router();
const resend = new Resend(process.env.RESEND_API_KEY);

const BUSINESS_EMAIL = process.env.ADMIN_EMAIL ?? "info@beaware-cybersecurity.com";
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";

const contactLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a few minutes before submitting again." },
  keyGenerator: (req) =>
    ((req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ?? req.socket?.remoteAddress ?? "unknown"),
});

const serviceLabels: Record<string, string> = {
  consult: "Cybersecurity Consulting",
  vciso: "Virtual CISO (vCISO)",
  vapt: "Penetration Testing & Vulnerability Assessment",
  awareness: "Cybersecurity Awareness",
  survey: "Assessments & Surveys",
  other: "Other / General Inquiry",
};

router.post("/contact", contactLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, type, message } = req.body;

    if (!firstName || !lastName || !email || !message) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const serviceLabel = serviceLabels[type] || type || "Not specified";
    const fullName = `${firstName} ${lastName}`;

    const businessHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a2e;">
        <div style="background: linear-gradient(135deg, #0F4C81, #1e40af); padding: 24px 32px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 22px;">New Website Enquiry</h1>
          <p style="color: #bfdbfe; margin: 4px 0 0; font-size: 14px;">BeAware Cybersecurity</p>
        </div>
        <div style="background: #f8fafc; padding: 32px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; font-weight: bold; color: #475569; width: 160px; vertical-align: top;">Full Name</td>
              <td style="padding: 10px 0; color: #1e293b;">${fullName}</td>
            </tr>
            <tr style="border-top: 1px solid #e2e8f0;">
              <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Email</td>
              <td style="padding: 10px 0; color: #1e293b;"><a href="mailto:${email}" style="color: #2563eb;">${email}</a></td>
            </tr>
            <tr style="border-top: 1px solid #e2e8f0;">
              <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Phone</td>
              <td style="padding: 10px 0; color: #1e293b;">${phone || "Not provided"}</td>
            </tr>
            <tr style="border-top: 1px solid #e2e8f0;">
              <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Service Interest</td>
              <td style="padding: 10px 0;">
                <span style="background: #dbeafe; color: #1e40af; padding: 2px 10px; border-radius: 999px; font-size: 13px; font-weight: bold;">${serviceLabel}</span>
              </td>
            </tr>
            <tr style="border-top: 1px solid #e2e8f0;">
              <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Message</td>
              <td style="padding: 10px 0; color: #1e293b; line-height: 1.6;">${message.replace(/\n/g, "<br>")}</td>
            </tr>
          </table>
          <div style="margin-top: 24px; padding: 16px; background: #eff6ff; border-radius: 8px; border-left: 4px solid #2563eb;">
            <p style="margin: 0; color: #1e40af; font-size: 13px;">Reply directly to this email to respond to <strong>${fullName}</strong>.</p>
          </div>
        </div>
      </div>
    `;

    const userHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a2e;">
        <div style="background: linear-gradient(135deg, #0F4C81, #1e40af); padding: 24px 32px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 22px;">Thank you for reaching out</h1>
          <p style="color: #bfdbfe; margin: 4px 0 0; font-size: 14px;">BeAware Cybersecurity</p>
        </div>
        <div style="background: #f8fafc; padding: 32px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none;">
          <p style="color: #334155; line-height: 1.7;">Dear ${firstName},</p>
          <p style="color: #334155; line-height: 1.7;">
            We've received your message and our team will review it shortly. You can expect to hear from us within 1–2 business days.
          </p>
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; margin: 24px 0;">
            <p style="margin: 0 0 8px; font-size: 13px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Your enquiry summary</p>
            <p style="margin: 4px 0; color: #1e293b; font-size: 14px;"><strong>Service:</strong> ${serviceLabel}</p>
            <p style="margin: 4px 0; color: #1e293b; font-size: 14px;"><strong>Message:</strong> ${message.length > 120 ? message.slice(0, 120) + "..." : message}</p>
          </div>
          <p style="color: #334155; line-height: 1.7;">
            In the meantime, feel free to explore our <a href="https://beaware-cybersecurity.com" style="color: #2563eb;">website</a> or visit our Cyber Knowledge Hub for cybersecurity awareness resources.
          </p>
          <p style="color: #334155; line-height: 1.7; margin-top: 24px;">
            Best regards,<br>
            <strong>BeAware Cybersecurity Team</strong>
          </p>
        </div>
        <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 16px;">
          This is an automated confirmation. Please do not reply to this email.
        </p>
      </div>
    `;

    await db.insert(contactSubmissions).values({
      firstName, lastName, email,
      phone: phone || null,
      type: type || null,
      message,
    }).catch(e => console.error("Failed to store contact submission:", e));

    const [businessResult, userResult] = await Promise.allSettled([
      resend.emails.send({
        from: FROM_EMAIL,
        to: BUSINESS_EMAIL,
        replyTo: email,
        subject: `[BeAware Enquiry] ${serviceLabel} — ${fullName}`,
        html: businessHtml,
      }),
      email
        ? resend.emails.send({
            from: FROM_EMAIL,
            to: email,
            subject: "We've received your message — BeAware Cybersecurity",
            html: userHtml,
          })
        : Promise.resolve({ status: "skipped" }),
    ]);

    if (businessResult.status === "rejected") {
      console.error("Failed to send business notification:", businessResult.reason);
      return res.status(500).json({ error: "Failed to send message. Please try again." });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return res.status(500).json({ error: "Unexpected error. Please try again." });
  }
});

export default router;
