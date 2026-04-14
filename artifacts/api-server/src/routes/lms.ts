import { Router } from "express";
import { db } from "@workspace/db";
import {
  lmsCoursesTable, lmsQuizQuestionsTable, lmsUserProgressTable, lmsAssignmentsTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, asc, and, desc } from "drizzle-orm";
import { randomUUID } from "crypto";
import { saveVersion } from "./approvals";

const router = Router();

// ── Public: list published courses ─────────────────────────────────────────────
router.get("/lms/courses", async (_req, res) => {
  try {
    const courses = await db
      .select()
      .from(lmsCoursesTable)
      .where(eq(lmsCoursesTable.isPublished, true))
      .orderBy(asc(lmsCoursesTable.sortOrder), asc(lmsCoursesTable.createdAt));

    const withCounts = await Promise.all(
      courses.map(async (c) => {
        const questions = await db
          .select({ id: lmsQuizQuestionsTable.id })
          .from(lmsQuizQuestionsTable)
          .where(eq(lmsQuizQuestionsTable.courseId, c.id));
        return { ...c, questionCount: questions.length };
      })
    );
    res.json(withCounts);
  } catch (err) {
    console.error("GET /lms/courses", err);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

// ── Public: course detail (questions without correctIndex) ─────────────────────
router.get("/lms/courses/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [course] = await db.select().from(lmsCoursesTable).where(eq(lmsCoursesTable.id, id));
    if (!course || !course.isPublished) return res.status(404).json({ error: "Course not found" });

    const questions = await db
      .select({
        id:           lmsQuizQuestionsTable.id,
        questionEn:   lmsQuizQuestionsTable.questionEn,
        questionAr:   lmsQuizQuestionsTable.questionAr,
        options:      lmsQuizQuestionsTable.options,
        sortOrder:    lmsQuizQuestionsTable.sortOrder,
      })
      .from(lmsQuizQuestionsTable)
      .where(eq(lmsQuizQuestionsTable.courseId, id))
      .orderBy(asc(lmsQuizQuestionsTable.sortOrder));

    res.json({ ...course, questions });
  } catch (err) {
    console.error("GET /lms/courses/:id", err);
    res.status(500).json({ error: "Failed to fetch course" });
  }
});

// ── Auth: get my progress for a course ────────────────────────────────────────
router.get("/lms/courses/:id/my-progress", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const courseId = parseInt(req.params.id, 10);
    const [progress] = await db
      .select()
      .from(lmsUserProgressTable)
      .where(and(eq(lmsUserProgressTable.userId, userId), eq(lmsUserProgressTable.courseId, courseId)));
    res.json(progress ?? null);
  } catch (err) {
    console.error("GET /lms/courses/:id/my-progress", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Auth: update video progress ────────────────────────────────────────────────
// For video_only mode: automatically marks complete + issues certificate at 100%
router.post("/lms/courses/:id/video-progress", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const courseId = parseInt(req.params.id, 10);
    const { percent } = req.body;
    if (typeof percent !== "number" || percent < 0 || percent > 100) {
      return res.status(400).json({ error: "percent must be 0–100" });
    }

    const [course] = await db.select().from(lmsCoursesTable).where(eq(lmsCoursesTable.id, courseId));
    if (!course) return res.status(404).json({ error: "Course not found" });

    const [existing] = await db
      .select()
      .from(lmsUserProgressTable)
      .where(and(eq(lmsUserProgressTable.userId, userId), eq(lmsUserProgressTable.courseId, courseId)));

    const newPct = existing ? Math.max(existing.videoProgress, percent) : percent;

    // For video_only mode (or quiz-disabled): auto-complete when video reaches 100%
    const isVideoOnly = course.completionMode === "video_only" || !course.quizEnabled;
    const shouldAutoComplete = isVideoOnly && newPct >= 100 && !(existing?.passed);

    const certToken = shouldAutoComplete && course.certificateEnabled ? randomUUID() : undefined;

    if (existing) {
      const [updated] = await db
        .update(lmsUserProgressTable)
        .set({
          videoProgress: newPct,
          ...(shouldAutoComplete ? {
            passed: true,
            completedAt: new Date(),
            ...(certToken ? { certificateToken: certToken } : {}),
          } : {}),
        })
        .where(eq(lmsUserProgressTable.id, existing.id))
        .returning();
      return res.json(updated);
    } else {
      const [created] = await db
        .insert(lmsUserProgressTable)
        .values({
          userId,
          courseId,
          videoProgress: newPct,
          ...(shouldAutoComplete ? {
            passed: true,
            completedAt: new Date(),
            ...(certToken ? { certificateToken: certToken } : {}),
          } : {}),
        })
        .returning();
      return res.json(created);
    }
  } catch (err) {
    console.error("POST /lms/courses/:id/video-progress", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Auth: submit quiz ──────────────────────────────────────────────────────────
router.post("/lms/courses/:id/quiz", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const courseId = parseInt(req.params.id, 10);
    const { answers } = req.body as { answers: number[] };
    if (!Array.isArray(answers)) return res.status(400).json({ error: "answers must be an array" });

    const [course] = await db.select().from(lmsCoursesTable).where(eq(lmsCoursesTable.id, courseId));
    if (!course) return res.status(404).json({ error: "Course not found" });

    const questions = await db
      .select()
      .from(lmsQuizQuestionsTable)
      .where(eq(lmsQuizQuestionsTable.courseId, courseId))
      .orderBy(asc(lmsQuizQuestionsTable.sortOrder));

    if (questions.length === 0) return res.status(400).json({ error: "No questions" });

    const [existing] = await db
      .select()
      .from(lmsUserProgressTable)
      .where(and(eq(lmsUserProgressTable.userId, userId), eq(lmsUserProgressTable.courseId, courseId)));

    if (existing && existing.passed) {
      return res.json({ already: true, passed: true, score: existing.lastScore, progress: existing });
    }

    const attemptsUsed = existing?.quizAttempts ?? 0;
    if (attemptsUsed >= course.maxAttempts) {
      return res.status(400).json({ error: "Max attempts reached", maxAttempts: course.maxAttempts });
    }

    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.correctIndex) correct++;
    });
    const scorePercent = Math.round((correct / questions.length) * 100);
    const passed = scorePercent >= course.passingScore;

    let certificateToken: string | null = null;
    if (passed && course.certificateEnabled) certificateToken = randomUUID();

    const completedAt = passed ? new Date() : undefined;

    let progress;
    if (existing) {
      [progress] = await db
        .update(lmsUserProgressTable)
        .set({
          quizAttempts: attemptsUsed + 1,
          lastScore: scorePercent,
          passed,
          ...(passed ? { completedAt, certificateToken } : {}),
        })
        .where(eq(lmsUserProgressTable.id, existing.id))
        .returning();
    } else {
      [progress] = await db
        .insert(lmsUserProgressTable)
        .values({
          userId,
          courseId,
          videoProgress: 0,
          quizAttempts: 1,
          lastScore: scorePercent,
          passed,
          ...(passed ? { completedAt, certificateToken } : {}),
        })
        .returning();
    }

    res.json({
      score: scorePercent,
      passed,
      correct,
      total: questions.length,
      attemptsUsed: progress.quizAttempts,
      maxAttempts: course.maxAttempts,
      passingScore: course.passingScore,
      certificateToken: passed ? progress.certificateToken : null,
      progress,
    });
  } catch (err) {
    console.error("POST /lms/courses/:id/quiz", err);
    res.status(500).json({ error: "Failed to submit quiz" });
  }
});

// ── Public: certificate verification ──────────────────────────────────────────
router.get("/lms/certificate/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const [progress] = await db
      .select()
      .from(lmsUserProgressTable)
      .where(eq(lmsUserProgressTable.certificateToken, token));
    if (!progress) return res.status(404).json({ error: "Certificate not found" });

    const [course] = await db.select().from(lmsCoursesTable).where(eq(lmsCoursesTable.id, progress.courseId));
    res.json({ progress, course: course ?? null });
  } catch (err) {
    console.error("GET /lms/certificate/:token", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Auth: get my progress across all courses ───────────────────────────────────
router.get("/lms/my-progress", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const rows = await db
      .select()
      .from(lmsUserProgressTable)
      .where(eq(lmsUserProgressTable.userId, userId));
    res.json(rows);
  } catch (err) {
    console.error("GET /lms/my-progress", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: list all courses ─────────────────────────────────────────────────────
router.get("/lms/admin/courses", requireAdmin, async (_req, res) => {
  try {
    const courses = await db
      .select()
      .from(lmsCoursesTable)
      .orderBy(asc(lmsCoursesTable.sortOrder), asc(lmsCoursesTable.createdAt));

    const withCounts = await Promise.all(
      courses.map(async (c) => {
        const questions = await db
          .select({ id: lmsQuizQuestionsTable.id })
          .from(lmsQuizQuestionsTable)
          .where(eq(lmsQuizQuestionsTable.courseId, c.id));
        const completions = await db
          .select({ id: lmsUserProgressTable.id })
          .from(lmsUserProgressTable)
          .where(and(eq(lmsUserProgressTable.courseId, c.id), eq(lmsUserProgressTable.passed, true)));
        return { ...c, questionCount: questions.length, completionCount: completions.length };
      })
    );
    res.json(withCounts);
  } catch (err) {
    console.error("GET /lms/admin/courses", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: create course ─────────────────────────────────────────────────────
router.post("/lms/admin/courses", requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    const [course] = await db.insert(lmsCoursesTable).values({
      titleEn:          data.titleEn ?? "",
      titleAr:          data.titleAr ?? "",
      descEn:           data.descEn ?? "",
      descAr:           data.descAr ?? "",
      thumbnailUrl:     data.thumbnailUrl ?? "",
      videoUrl:         data.videoUrl ?? "",
      videoProvider:    data.videoProvider ?? "youtube",
      passingScore:     data.passingScore ?? 70,
      maxAttempts:      data.maxAttempts ?? 3,
      estimatedMinutes: data.estimatedMinutes ?? 30,
      category:         data.category ?? "awareness",
      framework:        data.framework ?? "",
      audience:         data.audience ?? "general",
      tags:             data.tags ?? [],
      tagsAr:           data.tagsAr ?? [],
      isPublished:      data.isPublished ?? false,
      sortOrder:        data.sortOrder ?? 0,
    }).returning();
    res.json(course);
  } catch (err) {
    console.error("POST /lms/admin/courses", err);
    res.status(500).json({ error: "Failed to create course" });
  }
});

// ── Admin: update course ─────────────────────────────────────────────────────
router.put("/lms/admin/courses/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const adminId = (req as any).userId as string;
    const data = req.body;
    const [current] = await db.select().from(lmsCoursesTable).where(eq(lmsCoursesTable.id, id));
    if (!current) return res.status(404).json({ error: "Course not found" });
    await saveVersion("course", id, { ...current } as Record<string, unknown>, adminId).catch(() => {});
    const [updated] = await db
      .update(lmsCoursesTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(lmsCoursesTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Course not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /lms/admin/courses/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: delete course ─────────────────────────────────────────────────────
router.delete("/lms/admin/courses/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.delete(lmsCoursesTable).where(eq(lmsCoursesTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /lms/admin/courses/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: publish/unpublish ─────────────────────────────────────────────────
router.patch("/lms/admin/courses/:id/publish", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { isPublished } = req.body;
    const [updated] = await db
      .update(lmsCoursesTable)
      .set({ isPublished: Boolean(isPublished), updatedAt: new Date() })
      .where(eq(lmsCoursesTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error("PATCH /lms/admin/courses/:id/publish", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: list questions for a course ─────────────────────────────────────────
router.get("/lms/admin/courses/:id/questions", requireAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    const questions = await db
      .select()
      .from(lmsQuizQuestionsTable)
      .where(eq(lmsQuizQuestionsTable.courseId, courseId))
      .orderBy(asc(lmsQuizQuestionsTable.sortOrder));
    res.json(questions);
  } catch (err) {
    console.error("GET /lms/admin/courses/:id/questions", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: add question ─────────────────────────────────────────────────────────
router.post("/lms/admin/courses/:id/questions", requireAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    const { questionEn, questionAr, options, correctIndex, sortOrder } = req.body;
    const [q] = await db
      .insert(lmsQuizQuestionsTable)
      .values({ courseId, questionEn, questionAr, options, correctIndex: correctIndex ?? 0, sortOrder: sortOrder ?? 0 })
      .returning();
    res.json(q);
  } catch (err) {
    console.error("POST /lms/admin/courses/:id/questions", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: update question ─────────────────────────────────────────────────────
router.put("/lms/admin/questions/:qid", requireAdmin, async (req, res) => {
  try {
    const qid = parseInt(req.params.qid, 10);
    const { questionEn, questionAr, options, correctIndex, sortOrder } = req.body;
    const [updated] = await db
      .update(lmsQuizQuestionsTable)
      .set({ questionEn, questionAr, options, correctIndex, sortOrder })
      .where(eq(lmsQuizQuestionsTable.id, qid))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /lms/admin/questions/:qid", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: delete question ─────────────────────────────────────────────────────
router.delete("/lms/admin/questions/:qid", requireAdmin, async (req, res) => {
  try {
    const qid = parseInt(req.params.qid, 10);
    await db.delete(lmsQuizQuestionsTable).where(eq(lmsQuizQuestionsTable.id, qid));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /lms/admin/questions/:qid", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: course completions ─────────────────────────────────────────────────
router.get("/lms/admin/courses/:id/completions", requireAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    const completions = await db
      .select()
      .from(lmsUserProgressTable)
      .where(and(eq(lmsUserProgressTable.courseId, courseId), eq(lmsUserProgressTable.passed, true)))
      .orderBy(desc(lmsUserProgressTable.completedAt));
    res.json(completions);
  } catch (err) {
    console.error("GET /lms/admin/courses/:id/completions", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: all assignments ────────────────────────────────────────────────────
router.get("/lms/admin/assignments", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(lmsAssignmentsTable)
      .orderBy(desc(lmsAssignmentsTable.createdAt));
    res.json(rows);
  } catch (err) {
    console.error("GET /lms/admin/assignments", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: create assignment ──────────────────────────────────────────────────
router.post("/lms/admin/assignments", requireAdmin, async (req, res) => {
  try {
    const auth = (req as any).auth;
    const assignedBy = auth?.userId ?? "admin";
    const { userId, courseId, deadline } = req.body;
    const [row] = await db
      .insert(lmsAssignmentsTable)
      .values({ userId, courseId: parseInt(courseId, 10), assignedBy, deadline: deadline ? new Date(deadline) : null })
      .returning();
    res.json(row);
  } catch (err) {
    console.error("POST /lms/admin/assignments", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: delete assignment ──────────────────────────────────────────────────
router.delete("/lms/admin/assignments/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.delete(lmsAssignmentsTable).where(eq(lmsAssignmentsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /lms/admin/assignments/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: all user progress (leaderboard/reporting) ─────────────────────────
router.get("/lms/admin/progress", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(lmsUserProgressTable)
      .orderBy(desc(lmsUserProgressTable.startedAt));
    res.json(rows);
  } catch (err) {
    console.error("GET /lms/admin/progress", err);
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
