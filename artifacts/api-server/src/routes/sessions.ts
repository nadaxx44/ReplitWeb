import { Router } from "express";
import { db } from "@workspace/db";
import {
  courseSessionsTable,
  courseBookingsTable,
  coursesTable,
  paymentsTable,
  courseEnrollmentsTable,
  type InsertCourseSession,
  type InsertCourseBooking,
} from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";
import { getAuth } from "@clerk/express";
import { eq, asc, desc, gte, and, or, inArray } from "drizzle-orm";
import { createNotification } from "./notifications";

const router = Router();

// ── Public: get upcoming active sessions for a course ─────────────────────────
router.get("/courses/:courseId/sessions", async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    if (isNaN(courseId)) return res.status(400).json({ error: "Invalid course id" });

    const today = new Date().toISOString().split("T")[0];
    const sessions = await db
      .select()
      .from(courseSessionsTable)
      .where(eq(courseSessionsTable.courseId, courseId))
      .orderBy(asc(courseSessionsTable.date));

    const upcoming = sessions.filter(s => s.isActive && s.date >= today);
    res.json(upcoming);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

// ── Public: create a course booking ──────────────────────────────────────────
router.post("/courses/book", async (req, res) => {
  try {
    const { sessionId, courseId, name, email, phone, organization, notes } = req.body;
    if (!sessionId || !courseId || !name || !email) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const [session] = await db
      .select()
      .from(courseSessionsTable)
      .where(eq(courseSessionsTable.id, sessionId))
      .limit(1);

    if (!session || !session.isActive) {
      return res.status(400).json({ error: "Session not available" });
    }
    if (!session.registrationOpen) {
      return res.status(400).json({ error: "Registration is closed for this session" });
    }
    if (session.capacity > 0 && session.registeredCount >= session.capacity) {
      return res.status(400).json({ error: "Session is full" });
    }

    const userId = getAuth(req).userId ?? "";

    // ── Duplicate booking guard ───────────────────────────────────────────────
    if (userId) {
      const [existing] = await db
        .select({ id: courseBookingsTable.id })
        .from(courseBookingsTable)
        .where(
          and(
            eq(courseBookingsTable.userId, userId),
            or(
              eq(courseBookingsTable.sessionId, sessionId),
              eq(courseBookingsTable.courseId, courseId),
            ),
          )
        )
        .limit(1);

      if (existing) {
        return res.status(409).json({ error: "Already booked", code: "ALREADY_BOOKED" });
      }
    }

    const [booking] = await db
      .insert(courseBookingsTable)
      .values({
        sessionId, courseId, userId,
        name, email,
        phone: phone ?? "", organization: organization ?? "", notes: notes ?? "",
        status: "confirmed",
      })
      .returning();

    await db
      .update(courseSessionsTable)
      .set({ registeredCount: session.registeredCount + 1 })
      .where(eq(courseSessionsTable.id, sessionId));

    if (userId) {
      await createNotification({
        userId,
        type: "booking",
        title: "Session Booked — Access Granted",
        titleAr: "تم الحجز — تم منح الوصول",
        message: "Your session has been booked. You now have full access to all course content.",
        messageAr: "تم حجز جلستك. لديك الآن وصول كامل لمحتوى الدورة.",
      });
    }

    res.json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create booking" });
  }
});

// ── Auth: check user's access to a framework course ──────────────────────────
// Access = confirmed/pending booking OR completed payment of type "framework_course"
router.get("/courses/:courseId/my-access", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const courseId = parseInt(req.params.courseId, 10);
    if (isNaN(courseId)) return res.status(400).json({ error: "Invalid course id" });

    const [[booking], [fwPayment], [sessionPayment]] = await Promise.all([
      // 1. Any confirmed booking for this course (free or post-webhook paid)
      db.select()
        .from(courseBookingsTable)
        .where(and(
          eq(courseBookingsTable.userId, userId),
          eq(courseBookingsTable.courseId, courseId),
        ))
        .limit(1),
      // 2. Completed payment of type "framework_course" directly referencing this course
      db.select()
        .from(paymentsTable)
        .where(and(
          eq(paymentsTable.userId, userId),
          eq(paymentsTable.type, "framework_course"),
          eq(paymentsTable.referenceId, courseId),
          eq(paymentsTable.status, "completed"),
        ))
        .limit(1),
      // 3. Completed payment of type "session" whose parentCourseId matches
      //    (covers paid session bookings even before the webhook creates the booking record)
      db.select()
        .from(paymentsTable)
        .where(and(
          eq(paymentsTable.userId, userId),
          eq(paymentsTable.type, "session"),
          eq(paymentsTable.parentCourseId, courseId),
          eq(paymentsTable.status, "completed"),
        ))
        .limit(1),
    ]);

    const payment = fwPayment ?? sessionPayment ?? null;
    res.json({
      hasAccess: !!(booking || payment),
      source: payment ? "payment" : booking ? "booking" : null,
      booking: booking ?? null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to check course access" });
  }
});

// ── Admin: get ALL sessions (optionally filtered by courseId) ─────────────────
router.get("/admin/sessions", requireAdmin, async (req, res) => {
  try {
    const courseId = req.query.courseId ? parseInt(req.query.courseId as string) : null;
    const rows = courseId
      ? await db.select().from(courseSessionsTable).where(eq(courseSessionsTable.courseId, courseId)).orderBy(asc(courseSessionsTable.date))
      : await db.select().from(courseSessionsTable).orderBy(asc(courseSessionsTable.date));
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

// ── Admin: create session for a course ───────────────────────────────────────
router.post("/admin/courses/:courseId/sessions", requireAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const { date, time, endTime, mode, location, capacity, timezone, registrationOpen, notes } = req.body;
    if (!date || !time) return res.status(400).json({ error: "date and time are required" });

    const [session] = await db
      .insert(courseSessionsTable)
      .values({
        courseId, date, time, endTime: endTime ?? "", mode: mode ?? "online",
        location: location ?? "", capacity: capacity ?? 0,
        timezone: timezone ?? "Asia/Riyadh",
        registrationOpen: registrationOpen !== undefined ? registrationOpen : true,
        notes: notes ?? "",
      })
      .returning();

    res.json(session);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create session" });
  }
});

// ── Admin: update session ─────────────────────────────────────────────────────
router.put("/admin/sessions/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { date, time, endTime, mode, location, capacity, isActive, timezone, registrationOpen, notes } = req.body;

    const [updated] = await db
      .update(courseSessionsTable)
      .set({
        ...(date !== undefined && { date }),
        ...(time !== undefined && { time }),
        ...(endTime !== undefined && { endTime }),
        ...(mode !== undefined && { mode }),
        ...(location !== undefined && { location }),
        ...(capacity !== undefined && { capacity }),
        ...(isActive !== undefined && { isActive }),
        ...(timezone !== undefined && { timezone }),
        ...(registrationOpen !== undefined && { registrationOpen }),
        ...(notes !== undefined && { notes }),
        updatedAt: new Date(),
      })
      .where(eq(courseSessionsTable.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Session not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update session" });
  }
});

// ── Admin: delete session ─────────────────────────────────────────────────────
router.delete("/admin/sessions/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(courseSessionsTable).where(eq(courseSessionsTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete session" });
  }
});

// ── Admin: get all course bookings ────────────────────────────────────────────
router.get("/admin/course-bookings", requireAdmin, async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(courseBookingsTable)
      .orderBy(desc(courseBookingsTable.createdAt));
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch course bookings" });
  }
});

// ── Admin: update course booking status ──────────────────────────────────────
router.patch("/admin/course-bookings/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const [updated] = await db
      .update(courseBookingsTable)
      .set({ status })
      .where(eq(courseBookingsTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update booking" });
  }
});

// ── Auth: My Learning — all courses the user has enrolled in ─────────────────
router.get("/my-learning", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;

    // 1. All booking-based enrollments for this user
    const bookings = await db
      .select()
      .from(courseBookingsTable)
      .where(eq(courseBookingsTable.userId, userId))
      .orderBy(desc(courseBookingsTable.createdAt));

    // 2. All completed direct-purchase payments (framework_course or session type)
    const payments = await db
      .select()
      .from(paymentsTable)
      .where(and(
        eq(paymentsTable.userId, userId),
        eq(paymentsTable.status, "completed"),
      ));

    // 3. Manually assigned enrollments
    const assignments = await db
      .select()
      .from(courseEnrollmentsTable)
      .where(eq(courseEnrollmentsTable.userId, userId));

    // Build a deduplicated set of courseIds
    const courseIdSet = new Set<number>();
    bookings.forEach(b => courseIdSet.add(b.courseId));
    payments.forEach(p => {
      if (p.type === "framework_course") courseIdSet.add(p.referenceId);
      if (p.type === "session" && p.parentCourseId) courseIdSet.add(p.parentCourseId);
    });
    assignments.forEach(a => courseIdSet.add(a.courseId));

    const courseIds = Array.from(courseIdSet);
    if (courseIds.length === 0) return res.json([]);

    // 4. Fetch the actual course records
    const courses = await db
      .select()
      .from(coursesTable)
      .where(inArray(coursesTable.id, courseIds));

    // Build enrollment metadata map
    const enrollmentMap = new Map<number, { source: string; enrolledAt: string }>();
    assignments.forEach(a => {
      if (!enrollmentMap.has(a.courseId)) {
        enrollmentMap.set(a.courseId, { source: "assigned", enrolledAt: a.createdAt.toISOString() });
      }
    });
    bookings.forEach(b => {
      if (!enrollmentMap.has(b.courseId)) {
        enrollmentMap.set(b.courseId, { source: "booking", enrolledAt: b.createdAt.toISOString() });
      }
    });
    payments.forEach(p => {
      const cid = p.type === "framework_course" ? p.referenceId : p.parentCourseId;
      if (cid && !enrollmentMap.has(cid)) {
        enrollmentMap.set(cid, { source: "payment", enrolledAt: p.createdAt.toISOString() });
      }
    });

    const result = courses.map(c => ({
      ...c,
      enrollmentSource: enrollmentMap.get(c.id)?.source ?? "booking",
      enrolledAt: enrollmentMap.get(c.id)?.enrolledAt ?? new Date().toISOString(),
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch learning courses" });
  }
});

export default router;
