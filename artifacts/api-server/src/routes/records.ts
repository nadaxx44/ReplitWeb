import { Router } from "express";
import { db } from "@workspace/db";
import {
  assessmentResultsTable,
  quizResultsTable,
  bookingsTable,
  surveyResponsesTable,
  availabilityConfigTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { and, desc, eq, notInArray } from "drizzle-orm";

function hhmmToAmpm(t: string): string {
  if (t.includes(" ")) return t;
  const [hStr, mStr] = t.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${m.toString().padStart(2, "0")} ${suffix}`;
}
import { createNotification } from "./notifications";
import { sendBookingConfirmedEmails } from "../lib/sendBookingEmail";

const router = Router();

router.post("/assessment-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { userName, difficulty, score, total, percentage, categoryBreakdown } = req.body;
    const [result] = await db.insert(assessmentResultsTable).values({
      userId,
      userName,
      difficulty,
      score,
      total,
      percentage,
      categoryBreakdown,
    }).returning();

    const passed = percentage >= 60;
    createNotification({
      userId,
      type: "learning",
      title: passed ? `Assessment Passed (${difficulty})` : `Assessment Completed (${difficulty})`,
      titleAr: passed ? `اجتزت التقييم (${difficulty})` : `أكملت التقييم (${difficulty})`,
      message: `You scored ${score}/${total} (${percentage}%) on the ${difficulty} assessment.`,
      messageAr: `حصلت على ${score}/${total} (${percentage}%) في تقييم المستوى ${difficulty}.`,
      link: "/profile",
    });

    res.json(result);
  } catch (err) {
    console.error("assessment-results error", err);
    res.status(500).json({ error: "Failed to save result" });
  }
});

router.get("/assessment-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(assessmentResultsTable)
      .where(eq(assessmentResultsTable.userId, userId))
      .orderBy(assessmentResultsTable.completedAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch results" });
  }
});

router.post("/quiz-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { userName, score, total, percentage } = req.body;
    const [result] = await db.insert(quizResultsTable).values({
      userId,
      userName,
      score,
      total,
      percentage,
    }).returning();
    res.json(result);
  } catch (err) {
    console.error("quiz-results error", err);
    res.status(500).json({ error: "Failed to save quiz result" });
  }
});

router.get("/quiz-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(quizResultsTable)
      .where(eq(quizResultsTable.userId, userId))
      .orderBy(quizResultsTable.completedAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch quiz results" });
  }
});

router.post("/bookings", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { name, email, phone, service, serviceId, date, time, notes } = req.body;

    if (!date || !time) {
      return res.status(400).json({ error: "Date and time are required" });
    }
    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    // Normalise time to 12-hour AM/PM format once — used throughout validation and storage
    const normalizedTime = hhmmToAmpm(time);

    // Validate slot availability against the current config
    const configRows = await db.select().from(availabilityConfigTable).limit(1);
    if (configRows.length > 0) {
      const config = configRows[0];
      const workingDays = (config.workingDays as number[]) ?? [1, 2, 3, 4];
      const blockedDates = (config.blockedDates as string[]) ?? [];
      const blockedTimeSlots = (config.blockedTimeSlots as { date: string; time: string }[]) ?? [];

      const dateObj = new Date(`${date}T00:00:00`);
      const dayOfWeek = dateObj.getDay();

      if (!workingDays.includes(dayOfWeek)) {
        return res.status(409).json({ error: "Selected date is not a working day" });
      }
      if (blockedDates.includes(date)) {
        return res.status(409).json({ error: "Selected date is blocked" });
      }
      const isBlockedSlot = blockedTimeSlots.some(
        s => s.date === date && hhmmToAmpm(s.time) === normalizedTime
      );
      if (isBlockedSlot) {
        return res.status(409).json({ error: "Selected time slot is blocked" });
      }

      // Check double-booking (exclude cancelled and completed so rescheduled slots are freed)
      const existing = await db.select({ id: bookingsTable.id })
        .from(bookingsTable)
        .where(
          and(
            eq(bookingsTable.date, date),
            eq(bookingsTable.time, normalizedTime),
            notInArray(bookingsTable.status, ["cancelled", "completed"])
          )
        )
        .limit(1);

      if (existing.length > 0) {
        return res.status(409).json({ error: "This time slot is already booked" });
      }
    }

    const [booking] = await db.insert(bookingsTable).values({
      userId,
      name,
      email,
      phone,
      service,
      serviceId: serviceId ? parseInt(serviceId, 10) : undefined,
      date,
      time: normalizedTime,
      notes,
      status: "confirmed",
    }).returning();

    // Send notification
    const svcName = service ?? "Consulting Session";
    createNotification({
      userId,
      type: "booking",
      title: `Booking Confirmed: ${svcName}`,
      titleAr: `تم تأكيد الحجز: ${svcName}`,
      message: `Your session for "${svcName}" has been booked for ${date} at ${normalizedTime}.`,
      messageAr: `تم حجز جلستك لـ "${svcName}" في ${date} الساعة ${normalizedTime}.`,
      link: "/profile",
    });

    // Send confirmation emails (non-blocking)
    sendBookingConfirmedEmails({
      name,
      email,
      service: svcName,
      date,
      time: normalizedTime,
      notes,
      bookingId: booking.id,
    }).catch(e => console.error("Booking confirmation email error:", e));

    res.json(booking);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("POST /bookings error:", msg, err);
    res.status(500).json({ error: `Booking failed: ${msg}` });
  }
});

router.get("/bookings", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(bookingsTable)
      .where(eq(bookingsTable.userId, userId))
      .orderBy(bookingsTable.createdAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

router.post("/survey-responses", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { answers, overallScore, domainScores } = req.body;
    const [response] = await db.insert(surveyResponsesTable).values({
      userId,
      answers,
      overallScore,
      domainScores,
    }).returning();
    res.json(response);
  } catch (err) {
    console.error("survey-responses error", err);
    res.status(500).json({ error: "Failed to save survey response" });
  }
});

router.get("/survey-responses", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(surveyResponsesTable)
      .where(eq(surveyResponsesTable.userId, userId))
      .orderBy(surveyResponsesTable.completedAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch survey responses" });
  }
});

// ── Admin: all assessment results ─────────────────────────────────────────────
router.get("/assessment-results/admin", requireAdmin, async (_req, res) => {
  try {
    const results = await db
      .select()
      .from(assessmentResultsTable)
      .orderBy(desc(assessmentResultsTable.completedAt));
    res.json(results);
  } catch (err) {
    console.error("GET /assessment-results/admin", err);
    res.status(500).json({ error: "Failed to fetch assessment results" });
  }
});

export default router;
