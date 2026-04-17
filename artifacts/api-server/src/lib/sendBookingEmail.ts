import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const BUSINESS_EMAIL = process.env.ADMIN_EMAIL ?? "mohmmadqahtani@hotmail.com";
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";

interface BookingEmailData {
  name: string;
  email: string;
  service: string;
  date: string;
  time: string;
  notes?: string | null;
  bookingId?: number;
}

function headerHtml(title: string) {
  return `
    <div style="background: linear-gradient(135deg, #0F4C81, #1e40af); padding: 24px 32px; border-radius: 12px 12px 0 0;">
      <h1 style="color: white; margin: 0; font-size: 22px;">${title}</h1>
      <p style="color: #bfdbfe; margin: 4px 0 0; font-size: 14px;">BeAware Cybersecurity</p>
    </div>
  `;
}

function wrapHtml(header: string, body: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a2e;">
      ${header}
      <div style="background: #f8fafc; padding: 32px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none;">
        ${body}
      </div>
      <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 16px;">
        BeAware Cybersecurity — Automated Notification
      </p>
    </div>
  `;
}

function bookingDetailsTable(data: BookingEmailData) {
  return `
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
      <tr>
        <td style="padding: 10px 0; font-weight: bold; color: #475569; width: 140px; vertical-align: top;">Booking ID</td>
        <td style="padding: 10px 0; color: #1e293b;">#${data.bookingId ?? "—"}</td>
      </tr>
      <tr style="border-top: 1px solid #e2e8f0;">
        <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Client Name</td>
        <td style="padding: 10px 0; color: #1e293b;">${data.name}</td>
      </tr>
      <tr style="border-top: 1px solid #e2e8f0;">
        <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Email</td>
        <td style="padding: 10px 0;"><a href="mailto:${data.email}" style="color: #2563eb;">${data.email}</a></td>
      </tr>
      <tr style="border-top: 1px solid #e2e8f0;">
        <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Service</td>
        <td style="padding: 10px 0; color: #1e293b;">${data.service}</td>
      </tr>
      <tr style="border-top: 1px solid #e2e8f0;">
        <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Date</td>
        <td style="padding: 10px 0; color: #1e293b;">${data.date}</td>
      </tr>
      <tr style="border-top: 1px solid #e2e8f0;">
        <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Time</td>
        <td style="padding: 10px 0; color: #1e293b;">${data.time}</td>
      </tr>
      ${data.notes ? `
      <tr style="border-top: 1px solid #e2e8f0;">
        <td style="padding: 10px 0; font-weight: bold; color: #475569; vertical-align: top;">Notes</td>
        <td style="padding: 10px 0; color: #1e293b;">${data.notes}</td>
      </tr>
      ` : ""}
    </table>
  `;
}

export async function sendBookingConfirmedEmails(data: BookingEmailData) {
  const userHtml = wrapHtml(
    headerHtml("Booking Confirmed"),
    `
    <p style="color: #334155; line-height: 1.7;">Dear ${data.name},</p>
    <p style="color: #334155; line-height: 1.7;">
      Your booking has been <strong style="color: #16a34a;">confirmed</strong>. Here are your booking details:
    </p>
    ${bookingDetailsTable(data)}
    <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin-top: 16px;">
      <p style="margin: 0; color: #15803d; font-size: 14px;">
        We look forward to connecting with you. If you need to make changes, please contact us as soon as possible.
      </p>
    </div>
    <p style="color: #334155; line-height: 1.7; margin-top: 24px;">
      Best regards,<br/>
      <strong>BeAware Cybersecurity Team</strong>
    </p>
  `
  );

  const adminHtml = wrapHtml(
    headerHtml("New Booking Confirmed"),
    `
    <p style="color: #334155;">A new booking has been confirmed:</p>
    ${bookingDetailsTable(data)}
  `
  );

  await Promise.allSettled([
    resend.emails.send({
      from: FROM_EMAIL,
      to: data.email,
      subject: `Booking Confirmed — BeAware Cybersecurity`,
      html: userHtml,
    }),
    resend.emails.send({
      from: FROM_EMAIL,
      to: BUSINESS_EMAIL,
      subject: `[New Booking] ${data.service} — ${data.name}`,
      html: adminHtml,
    }),
  ]);
}

export async function sendBookingRescheduledEmail(data: BookingEmailData) {
  const userHtml = wrapHtml(
    headerHtml("Booking Rescheduled"),
    `
    <p style="color: #334155; line-height: 1.7;">Dear ${data.name},</p>
    <p style="color: #334155; line-height: 1.7;">
      Your booking has been <strong style="color: #2563eb;">rescheduled</strong> to a new date and time. Here are your updated details:
    </p>
    ${bookingDetailsTable(data)}
    <p style="color: #334155; line-height: 1.7; margin-top: 24px;">
      Best regards,<br/>
      <strong>BeAware Cybersecurity Team</strong>
    </p>
  `
  );

  const adminHtml = wrapHtml(
    headerHtml("Booking Rescheduled"),
    `
    <p style="color: #334155;">A booking has been rescheduled:</p>
    ${bookingDetailsTable(data)}
  `
  );

  await Promise.allSettled([
    resend.emails.send({
      from: FROM_EMAIL,
      to: data.email,
      subject: `Booking Rescheduled — BeAware Cybersecurity`,
      html: userHtml,
    }),
    resend.emails.send({
      from: FROM_EMAIL,
      to: BUSINESS_EMAIL,
      subject: `[Rescheduled] ${data.service} — ${data.name}`,
      html: adminHtml,
    }),
  ]);
}

export async function sendBookingReminderEmail(data: BookingEmailData) {
  const userHtml = wrapHtml(
    headerHtml("Session Reminder — Tomorrow"),
    `
    <p style="color: #334155; line-height: 1.7;">Dear ${data.name},</p>
    <p style="color: #334155; line-height: 1.7;">
      This is a friendly reminder that your upcoming session is scheduled for <strong>tomorrow</strong>. Here are your booking details:
    </p>
    ${bookingDetailsTable(data)}
    <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin-top: 16px;">
      <p style="margin: 0; color: #1d4ed8; font-size: 14px;">
        If you need to reschedule or have any questions, please contact us as soon as possible.
      </p>
    </div>
    <p style="color: #334155; line-height: 1.7; margin-top: 24px;">
      Best regards,<br/>
      <strong>BeAware Cybersecurity Team</strong>
    </p>
  `
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: data.email,
    subject: `Reminder: Your Session Tomorrow — BeAware Cybersecurity`,
    html: userHtml,
  });
}

export async function sendBookingCancelledEmails(data: BookingEmailData) {
  const userHtml = wrapHtml(
    headerHtml("Booking Cancelled"),
    `
    <p style="color: #334155; line-height: 1.7;">Dear ${data.name},</p>
    <p style="color: #334155; line-height: 1.7;">
      Your booking has been <strong style="color: #dc2626;">cancelled</strong>. Details of the cancelled booking:
    </p>
    ${bookingDetailsTable(data)}
    <p style="color: #334155; line-height: 1.7; margin-top: 16px;">
      If you would like to rebook, please visit our website to schedule a new session.
    </p>
    <p style="color: #334155; line-height: 1.7; margin-top: 24px;">
      Best regards,<br/>
      <strong>BeAware Cybersecurity Team</strong>
    </p>
  `
  );

  const adminHtml = wrapHtml(
    headerHtml("Booking Cancelled"),
    `
    <p style="color: #334155;">A booking has been cancelled:</p>
    ${bookingDetailsTable(data)}
  `
  );

  await Promise.allSettled([
    resend.emails.send({
      from: FROM_EMAIL,
      to: data.email,
      subject: `Booking Cancelled — BeAware Cybersecurity`,
      html: userHtml,
    }),
    resend.emails.send({
      from: FROM_EMAIL,
      to: BUSINESS_EMAIL,
      subject: `[Cancelled] ${data.service} — ${data.name}`,
      html: adminHtml,
    }),
  ]);
}
