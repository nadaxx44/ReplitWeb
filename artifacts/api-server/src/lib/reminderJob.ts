import cron from "node-cron";
import { db } from "@workspace/db";
import { bookingsTable } from "@workspace/db/schema";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { sendBookingReminderEmail } from "./sendBookingEmail";

function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const dd = String(tomorrow.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

async function sendReminders() {
  const tomorrowDate = getTomorrowDateString();
  console.log(`[ReminderJob] Checking bookings for ${tomorrowDate}…`);

  try {
    const bookings = await db
      .select()
      .from(bookingsTable)
      .where(
        and(
          eq(bookingsTable.date, tomorrowDate),
          inArray(bookingsTable.status, ["confirmed", "rescheduled"]),
          isNull(bookingsTable.reminderSentAt)
        )
      );

    if (bookings.length === 0) {
      console.log("[ReminderJob] No bookings to remind for tomorrow.");
      return;
    }

    console.log(`[ReminderJob] Sending ${bookings.length} reminder(s)…`);

    const results = await Promise.allSettled(
      bookings.map(async (b) => {
        await sendBookingReminderEmail({
          name: b.name,
          email: b.email,
          service: b.service ?? "Consulting Session",
          date: b.date,
          time: b.time,
          notes: b.notes,
          bookingId: b.id,
        });
        await db
          .update(bookingsTable)
          .set({ reminderSentAt: new Date() })
          .where(eq(bookingsTable.id, b.id));
      })
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;
    console.log(
      `[ReminderJob] Done — ${succeeded} sent, ${failed} failed.`
    );
    if (failed > 0) {
      results.forEach((r, i) => {
        if (r.status === "rejected") {
          console.error(
            `[ReminderJob] Reminder failed for booking #${bookings[i].id}:`,
            r.reason
          );
        }
      });
    }
  } catch (err) {
    console.error("[ReminderJob] Error querying bookings:", err);
  }
}

export function startReminderJob() {
  if (!process.env.RESEND_API_KEY) {
    console.warn(
      "[ReminderJob] WARNING: RESEND_API_KEY is not set — reminder emails will not be delivered."
    );
  }

  cron.schedule("0 8 * * *", () => {
    sendReminders().catch((e) =>
      console.error("[ReminderJob] Unhandled error:", e)
    );
  });
  console.log("[ReminderJob] Scheduled — daily at 08:00.");
}
