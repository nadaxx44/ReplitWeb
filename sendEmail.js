import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendEmail() {
  const response = await resend.emails.send({
    from: "onboarding@resend.dev", // بريد صالح أو دومين موثق
    to: "nadaxx444@gmail.com", // بريدك المسجل في Resend فقط
    subject: "Test Email",
    html: "<p>This is a test email from Resend API.</p>",
  });

  console.log(response);
}

sendEmail();
