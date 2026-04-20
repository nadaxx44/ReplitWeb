import { Router } from "express";
import { db } from "@workspace/db";
import {
  lmsCoursesTable, lmsQuizQuestionsTable, lmsUserProgressTable, lmsAssignmentsTable,
  lmsCourseEnrollmentsTable, paymentsTable, lmsCourseAccessRevocationsTable,
  surveySubmissionsTable, orgMembersTable, lmsOrgsTable, lmsQuizAttemptsTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, asc, and, desc, count, or, sql, avg, isNotNull } from "drizzle-orm";
import { randomUUID } from "crypto";
import { saveVersion } from "./approvals";
import { Resend } from "resend";
import { clerkClient } from "@clerk/express";
import { createNotification } from "./notifications";
import { performOrgAssign } from "./org";

// Returns the orgId for an authenticated user (first active membership), or null.
async function getOrgIdForUser(userId: string): Promise<number | null> {
  const [membership] = await db
    .select({ orgId: orgMembersTable.orgId })
    .from(orgMembersTable)
    .where(and(eq(orgMembersTable.userId, userId), eq(orgMembersTable.status, "active")))
    .limit(1);
  return membership?.orgId ?? null;
}

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";

async function sendLmsEmail(to: string, subject: string, html: string) {
  try {
    await resend.emails.send({ from: FROM_EMAIL, to, subject, html });
  } catch (e) {
    console.error("LMS email send failed:", e);
  }
}

async function getUserEmail(userId: string): Promise<{ email: string; name: string } | null> {
  try {
    const user = await clerkClient.users.getUser(userId);
    const email = user.emailAddresses[0]?.emailAddress ?? "";
    const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || "Learner";
    return { email, name };
  } catch {
    return null;
  }
}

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

// ── Auth: check if user has submitted the post-course survey ──────────────────
router.get("/lms/courses/:id/post-survey-status", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const courseId = parseInt(req.params.id, 10);
    const [course] = await db.select({ postCourseSurveyId: lmsCoursesTable.postCourseSurveyId })
      .from(lmsCoursesTable).where(eq(lmsCoursesTable.id, courseId)).limit(1);
    if (!course?.postCourseSurveyId) return res.json({ submitted: false });
    const [sub] = await db.select({ id: surveySubmissionsTable.id })
      .from(surveySubmissionsTable)
      .where(and(
        eq(surveySubmissionsTable.surveyId, course.postCourseSurveyId),
        eq(surveySubmissionsTable.userId, userId),
      )).limit(1);
    res.json({ submitted: !!sub });
  } catch (err) {
    console.error("GET /lms/courses/:id/post-survey-status", err);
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

    let updatedProgress: any;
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
      updatedProgress = updated;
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
      updatedProgress = created;
    }

    if (shouldAutoComplete) {
      const userInfo = await getUserEmail(userId);
      if (userInfo?.email) {
        const courseName = course.titleEn;
        const certUrl = certToken ? `${process.env.PUBLIC_URL ?? ""}/lms/certificate/${certToken}` : null;
        sendLmsEmail(
          userInfo.email,
          `Congratulations! You completed: ${courseName}`,
          `<p>Hi ${userInfo.name},</p><p>You have successfully completed <strong>${courseName}</strong>.</p>${certUrl ? `<p>Download your certificate: <a href="${certUrl}">${certUrl}</a></p>` : ""}<p>Keep learning!</p>`
        );
      }
      createNotification({
        userId,
        type: "learning",
        title: `Course Completed: ${course.titleEn}`,
        titleAr: `تم إكمال الدورة: ${course.titleAr}`,
        message: `You have successfully completed "${course.titleEn}".${certToken ? " Your certificate is ready." : ""}`,
        messageAr: `لقد أكملت بنجاح "${course.titleAr}".${certToken ? " شهادتك جاهزة." : ""}`,
        link: certToken ? `/lms/certificate/${certToken}` : undefined,
      });
    }

    return res.json(updatedProgress);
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

    // Log this attempt for per-attempt history tracking
    const orgId = await getOrgIdForUser(userId);
    await db.insert(lmsQuizAttemptsTable).values({
      userId, courseId, orgId, score: scorePercent, passed,
    });

    if (passed) {
      const userInfo = await getUserEmail(userId);
      if (userInfo?.email) {
        const certUrl = certificateToken ? `${process.env.PUBLIC_URL ?? ""}/lms/certificate/${certificateToken}` : null;
        sendLmsEmail(
          userInfo.email,
          `Congratulations! You passed: ${course.titleEn}`,
          `<p>Hi ${userInfo.name},</p><p>You passed the quiz for <strong>${course.titleEn}</strong> with a score of <strong>${scorePercent}%</strong>.</p>${certUrl ? `<p>Download your certificate: <a href="${certUrl}">${certUrl}</a></p>` : ""}<p>Keep up the great work!</p>`
        );
      }
      createNotification({
        userId,
        type: "learning",
        title: `Quiz Passed: ${course.titleEn}`,
        titleAr: `اجتزت الاختبار: ${course.titleAr}`,
        message: `You scored ${scorePercent}% on the quiz for "${course.titleEn}".${certificateToken ? " Your certificate is ready." : ""}`,
        messageAr: `حصلت على ${scorePercent}% في اختبار "${course.titleAr}".${certificateToken ? " شهادتك جاهزة." : ""}`,
        link: certificateToken ? `/lms/certificate/${certificateToken}` : `/lms/course/${courseId}`,
      });
    } else {
      createNotification({
        userId,
        type: "learning",
        title: `Quiz Attempt: ${course.titleEn}`,
        titleAr: `محاولة اختبار: ${course.titleAr}`,
        message: `You scored ${scorePercent}% — passing score is ${course.passingScore}%. ${attemptsUsed + 1 < course.maxAttempts ? "You can try again." : "Maximum attempts reached."}`,
        messageAr: `حصلت على ${scorePercent}% — درجة النجاح هي ${course.passingScore}%. ${attemptsUsed + 1 < course.maxAttempts ? "يمكنك المحاولة مرة أخرى." : "تم الوصول للحد الأقصى من المحاولات."}`,
        link: `/lms/course/${courseId}`,
      });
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

// ── Auth: my assignments (with overdue detection) ─────────────────────────────
// Returns all assignments for the current user enriched with progress data and
// an `isOverdue` flag (deadline passed AND not yet passed).
router.get("/lms/my-assignments", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const now = new Date();

    const assignments = await db
      .select()
      .from(lmsAssignmentsTable)
      .where(eq(lmsAssignmentsTable.userId, userId))
      .orderBy(desc(lmsAssignmentsTable.assignedAt));

    const courseIds = [...new Set(assignments.map(a => a.courseId))];

    // Fetch courses and progress in parallel
    const [courses, progressRows] = await Promise.all([
      courseIds.length
        ? db.select({
            id: lmsCoursesTable.id,
            titleEn: lmsCoursesTable.titleEn,
            titleAr: lmsCoursesTable.titleAr,
            thumbnailUrl: lmsCoursesTable.thumbnailUrl,
            estimatedMinutes: lmsCoursesTable.estimatedMinutes,
            category: lmsCoursesTable.category,
          }).from(lmsCoursesTable)
            .where(sql`${lmsCoursesTable.id} = ANY(${sql.raw(`ARRAY[${courseIds.join(",")}]::int[]`)})`)
        : Promise.resolve([]),
      db.select()
        .from(lmsUserProgressTable)
        .where(eq(lmsUserProgressTable.userId, userId)),
    ]);

    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));
    const progressMap = Object.fromEntries(progressRows.map(p => [p.courseId, p]));

    const enriched = assignments.map(a => {
      const progress = progressMap[a.courseId] ?? null;
      const passed = progress?.passed ?? false;
      const isOverdue = !!(a.deadline && a.deadline < now && !passed);
      const daysUntilDeadline = a.deadline
        ? Math.ceil((a.deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        : null;

      return {
        ...a,
        course: courseMap[a.courseId] ?? null,
        progress,
        passed,
        isOverdue,
        daysUntilDeadline,
      };
    });

    res.json(enriched);
  } catch (err) {
    console.error("GET /lms/my-assignments", err);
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
      completionMode:   data.completionMode ?? "video_quiz",
      quizEnabled:      Boolean(data.quizEnabled ?? true),
      certificateEnabled: Boolean(data.certificateEnabled ?? true),
      passingScore:     Number(data.passingScore ?? 75),
      maxAttempts:      Number(data.maxAttempts ?? 3),
      estimatedMinutes: Number(data.estimatedMinutes ?? 30),
      category:         data.category ?? "awareness",
      framework:        data.framework ?? "",
      audience:         data.audience ?? "general",
      tags:             data.tags ?? [],
      tagsAr:           data.tagsAr ?? [],
      isPublished:      Boolean(data.isPublished ?? false),
      isAssignable:     Boolean(data.isAssignable ?? true),
      lmsContentType:   data.lmsContentType ?? "training_course",
      sortOrder:        Number(data.sortOrder ?? 0),
      isPaid:           Boolean(data.isPaid ?? false),
      price:            Number(data.price ?? 0),
      currency:         data.currency ?? "sar",
      hubContentId:     data.hubContentId ? Number(data.hubContentId) : null,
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
    // Explicitly pick only DB columns — never spread req.body directly (avoids
    // createdAt/updatedAt string → timestamp type mismatch in Drizzle)
    const [updated] = await db
      .update(lmsCoursesTable)
      .set({
        titleEn:            data.titleEn ?? current.titleEn,
        titleAr:            data.titleAr ?? current.titleAr,
        descEn:             data.descEn ?? current.descEn,
        descAr:             data.descAr ?? current.descAr,
        thumbnailUrl:       data.thumbnailUrl ?? current.thumbnailUrl,
        videoUrl:           data.videoUrl ?? current.videoUrl,
        videoProvider:      data.videoProvider ?? current.videoProvider,
        completionMode:     data.completionMode ?? current.completionMode,
        quizEnabled:        data.quizEnabled !== undefined ? Boolean(data.quizEnabled) : current.quizEnabled,
        certificateEnabled: data.certificateEnabled !== undefined ? Boolean(data.certificateEnabled) : current.certificateEnabled,
        passingScore:       data.passingScore !== undefined ? Number(data.passingScore) : current.passingScore,
        maxAttempts:        data.maxAttempts !== undefined ? Number(data.maxAttempts) : current.maxAttempts,
        estimatedMinutes:   data.estimatedMinutes !== undefined ? Number(data.estimatedMinutes) : current.estimatedMinutes,
        category:           data.category ?? current.category,
        framework:          data.framework ?? current.framework,
        audience:           data.audience ?? current.audience,
        tags:               data.tags ?? current.tags,
        tagsAr:             data.tagsAr ?? current.tagsAr,
        isPublished:        data.isPublished !== undefined ? Boolean(data.isPublished) : current.isPublished,
        isAssignable:       data.isAssignable !== undefined ? Boolean(data.isAssignable) : current.isAssignable,
        lmsContentType:     data.lmsContentType ?? current.lmsContentType,
        sortOrder:          data.sortOrder !== undefined ? Number(data.sortOrder) : current.sortOrder,
        isPaid:             data.isPaid !== undefined ? Boolean(data.isPaid) : current.isPaid,
        price:              data.price !== undefined ? Number(data.price) : current.price,
        currency:           data.currency ?? current.currency,
        hubContentId:       data.hubContentId !== undefined
                              ? (data.hubContentId ? Number(data.hubContentId) : null)
                              : current.hubContentId,
        updatedAt:          new Date(),
      })
      .where(eq(lmsCoursesTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Course not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /lms/admin/courses/:id", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to update course" });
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

// ── Admin: per-course metrics (completion rate, avg score, overdue count) ─────
router.get("/lms/admin/courses/:id/metrics", requireAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id, 10);

    // Total unique learners who have a progress record
    const [totalRow] = await db
      .select({ cnt: count() })
      .from(lmsUserProgressTable)
      .where(eq(lmsUserProgressTable.courseId, courseId));
    const totalLearners = Number(totalRow?.cnt ?? 0);

    // Completed learners (passed)
    const [completedRow] = await db
      .select({ cnt: count() })
      .from(lmsUserProgressTable)
      .where(and(eq(lmsUserProgressTable.courseId, courseId), eq(lmsUserProgressTable.passed, true)));
    const completedLearners = Number(completedRow?.cnt ?? 0);

    // Average quiz score (among learners who attempted the quiz at least once)
    const [avgRow] = await db
      .select({ avgScore: avg(lmsUserProgressTable.lastScore) })
      .from(lmsUserProgressTable)
      .where(and(eq(lmsUserProgressTable.courseId, courseId), isNotNull(lmsUserProgressTable.lastScore)));
    const avgScore = avgRow?.avgScore != null ? Math.round(Number(avgRow.avgScore)) : null;

    // Average video progress
    const [avgVideoRow] = await db
      .select({ avgVideo: avg(lmsUserProgressTable.videoProgress) })
      .from(lmsUserProgressTable)
      .where(eq(lmsUserProgressTable.courseId, courseId));
    const avgVideoProgress = avgVideoRow?.avgVideo != null ? Math.round(Number(avgVideoRow.avgVideo)) : 0;

    // Overdue assignments: deadline is in the past AND the learner has not passed
    const now = new Date();
    const assignments = await db
      .select({
        userId: lmsAssignmentsTable.userId,
        deadline: lmsAssignmentsTable.deadline,
        assignedAt: lmsAssignmentsTable.assignedAt,
      })
      .from(lmsAssignmentsTable)
      .where(and(
        eq(lmsAssignmentsTable.courseId, courseId),
        isNotNull(lmsAssignmentsTable.deadline),
      ));

    const completedUserIds = new Set(
      (await db
        .select({ userId: lmsUserProgressTable.userId })
        .from(lmsUserProgressTable)
        .where(and(eq(lmsUserProgressTable.courseId, courseId), eq(lmsUserProgressTable.passed, true)))
      ).map(r => r.userId)
    );

    const overdueCount = assignments.filter(
      a => a.deadline && a.deadline < now && !completedUserIds.has(a.userId)
    ).length;

    const completionRate = totalLearners > 0
      ? Math.round((completedLearners / totalLearners) * 100)
      : 0;

    res.json({
      courseId,
      totalLearners,
      completedLearners,
      completionRate,
      avgScore,
      avgVideoProgress,
      overdueCount,
    });
  } catch (err) {
    console.error("GET /lms/admin/courses/:id/metrics", err);
    res.status(500).json({ error: "Failed to compute metrics" });
  }
});

// ── Admin: list Clerk users for assignment UI ─────────────────────────────────
router.get("/lms/admin/users", requireAdmin, async (_req, res) => {
  try {
    const result = await clerkClient.users.getUserList({ limit: 200, orderBy: "-created_at" });
    const users = result.data.map(u => ({
      id: u.id,
      name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "User",
      email: u.emailAddresses[0]?.emailAddress ?? "",
    }));
    res.json(users);
  } catch (err) {
    console.error("GET /lms/admin/users", err);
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

// ── Admin: create assignment (bulk by email) ──────────────────────────────────
router.post("/lms/admin/assignments", requireAdmin, async (req, res) => {
  try {
    const auth = (req as any).auth;
    const assignedBy = auth?.userId ?? "admin";
    const { emails, courseId, deadline, assignmentType = "course" } = req.body;
    const emailList: string[] = (Array.isArray(emails) ? emails : [emails])
      .map((e: string) => e?.trim().toLowerCase())
      .filter(Boolean);
    if (!emailList.length || !courseId) {
      return res.status(400).json({ error: "emails and courseId are required" });
    }

    const cid = parseInt(courseId, 10);
    const [course] = await db.select().from(lmsCoursesTable).where(eq(lmsCoursesTable.id, cid));
    if (!course) return res.status(404).json({ error: "Course not found" });

    // Resolve org context for the assigning admin
    const orgId = await getOrgIdForUser(assignedBy);

    const created: any[] = [];
    const errors: { email: string; error: string }[] = [];

    for (const email of emailList) {
      try {
        const clerkResult = await clerkClient.users.getUserList({ emailAddress: [email] });
        if (!clerkResult.data.length) {
          errors.push({ email, error: "No Clerk account found for this email" });
          continue;
        }
        const clerkUser = clerkResult.data[0];
        const userId = clerkUser.id;
        const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || clerkUser.username || "Learner";

        const [existing] = await db
          .select()
          .from(lmsAssignmentsTable)
          .where(and(eq(lmsAssignmentsTable.userId, userId), eq(lmsAssignmentsTable.courseId, cid)));
        if (existing) {
          errors.push({ email, error: "Already assigned" });
          continue;
        }

        const now = new Date();
        const [row] = await db
          .insert(lmsAssignmentsTable)
          .values({
            userId,
            courseId: cid,
            assignedBy,
            assignmentType: assignmentType === "path" ? "path" : "course",
            orgId: orgId ?? null,
            deadline: deadline ? new Date(deadline) : null,
            assignedAt: now,
          })
          .returning();
        created.push({ ...row, userEmail: email, userName: name });

        sendLmsEmail(
          email,
          `You've been assigned a course: ${course.titleEn}`,
          `<p>Hi ${name},</p><p>You have been assigned a new course: <strong>${course.titleEn}</strong>.</p><p>Sign in to your account to start learning.</p><p>Good luck!</p>`
        );

        createNotification({
          userId,
          type: "learning",
          title: `Course Assigned: ${course.titleEn}`,
          titleAr: `تم تعيين دورة: ${course.titleAr}`,
          message: `You have been assigned the course "${course.titleEn}".${deadline ? ` Due: ${new Date(deadline).toLocaleDateString("en-GB")}.` : ""}`,
          messageAr: `تم تعيين دورة "${course.titleAr}" لك.${deadline ? ` الموعد النهائي: ${new Date(deadline).toLocaleDateString("ar-SA")}.` : ""}`,
          link: `/lms/course/${cid}`,
        });
      } catch (e) {
        errors.push({ email, error: String(e) });
      }
    }

    res.json({ created, errors });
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

// ═══════════════════════════════════════════════════════════════════════════════
// ENROLLMENT MANAGEMENT — LMS Courses
// ═══════════════════════════════════════════════════════════════════════════════

// ── GET /lms/admin/learners ── all enrollees across all courses ───────────────
router.get("/lms/admin/learners", requireAdmin, async (_req, res) => {
  try {
    // All manual enrollments
    const manual = await db.select().from(lmsCourseEnrollmentsTable);
    // All paid enrollments — include refunded for audit display
    const paid = await db.select().from(paymentsTable)
      .where(and(
        eq(paymentsTable.type, "lms_course"),
        or(eq(paymentsTable.status, "completed"), eq(paymentsTable.status, "refunded")),
      ));
    // All progress records
    const progress = await db.select().from(lmsUserProgressTable);
    // All courses (for name lookup)
    const courses = await db.select({ id: lmsCoursesTable.id, titleEn: lmsCoursesTable.titleEn, titleAr: lmsCoursesTable.titleAr })
      .from(lmsCoursesTable);
    const courseMap: Record<number, { titleEn: string; titleAr: string }> = {};
    for (const c of courses) courseMap[c.id] = { titleEn: c.titleEn, titleAr: c.titleAr };

    // All access revocations — keyed by "userId:courseId"
    const revocations = await db.select({ userId: lmsCourseAccessRevocationsTable.userId, courseId: lmsCourseAccessRevocationsTable.courseId })
      .from(lmsCourseAccessRevocationsTable);
    const revokedSet = new Set(revocations.map(r => `${r.userId}:${r.courseId}`));

    // Collect unique user IDs
    const userIds = new Set<string>();
    manual.forEach(m => userIds.add(m.userId));
    paid.forEach(p => userIds.add(p.userId));
    progress.forEach(pr => userIds.add(pr.userId));

    // Fetch Clerk user details
    const clerkUsers: Record<string, { name: string; email: string }> = {};
    for (const uid of Array.from(userIds)) {
      if (!uid) continue;
      try {
        const u = await clerkClient.users.getUser(uid);
        clerkUsers[uid] = {
          name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "User",
          email: u.emailAddresses[0]?.emailAddress ?? "",
        };
      } catch { clerkUsers[uid] = { name: uid, email: "" }; }
    }

    // Build progress map keyed by userId+courseId
    const progressMap: Record<string, typeof progress[0]> = {};
    for (const pr of progress) progressMap[`${pr.userId}:${pr.courseId}`] = pr;

    // Build per-user, per-course records
    const records: any[] = [];
    const seen = new Set<string>();

    const addRecord = (userId: string, courseId: number, source: string, enrolledAt: Date, paymentId?: number) => {
      const key = `${userId}:${courseId}:${source}`;
      if (seen.has(key)) return;
      seen.add(key);
      const pr = progressMap[`${userId}:${courseId}`];
      const course = courseMap[courseId];
      records.push({
        userId,
        name: clerkUsers[userId]?.name ?? userId,
        email: clerkUsers[userId]?.email ?? "",
        courseId,
        courseTitleEn: course?.titleEn ?? `Course #${courseId}`,
        courseTitleAr: course?.titleAr ?? `Course #${courseId}`,
        source,
        paymentId: paymentId ?? null,
        enrolledAt: enrolledAt.toISOString(),
        videoProgress: pr?.videoProgress ?? 0,
        passed: pr?.passed ?? false,
        completedAt: pr?.completedAt?.toISOString() ?? null,
        accessRevoked: source === "refunded" ? true : revokedSet.has(`${userId}:${courseId}`),
      });
    };

    for (const m of manual) addRecord(m.userId, m.courseId, "assigned", m.createdAt);
    for (const p of paid) addRecord(p.userId, p.referenceId, p.status === "refunded" ? "refunded" : "paid", p.createdAt, p.id);
    for (const pr of progress) {
      const key = `${pr.userId}:${pr.courseId}:self`;
      if (!seen.has(key)) addRecord(pr.userId, pr.courseId, "self", pr.startedAt);
    }

    res.json(records);
  } catch (err) {
    console.error("GET /lms/admin/learners", err);
    res.status(500).json({ error: "Failed to fetch learners" });
  }
});

// ── GET /lms/admin/courses/:id/enrollments ────────────────────────────────────
router.get("/lms/admin/courses/:id/enrollments", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    // Manual assignments from lms_course_enrollments
    const manual = await db.select().from(lmsCourseEnrollmentsTable)
      .where(eq(lmsCourseEnrollmentsTable.courseId, courseId));

    // Paid enrollments — include refunded for audit display
    const paid = await db.select().from(paymentsTable)
      .where(and(
        eq(paymentsTable.type, "lms_course"),
        eq(paymentsTable.referenceId, courseId),
        or(eq(paymentsTable.status, "completed"), eq(paymentsTable.status, "refunded")),
      ));

    // Progress records (may include free enrollments)
    const progress = await db.select().from(lmsUserProgressTable)
      .where(eq(lmsUserProgressTable.courseId, courseId));

    // Collect unique user IDs
    const userIds = new Set<string>();
    manual.forEach(m => userIds.add(m.userId));
    paid.forEach(p => userIds.add(p.userId));
    progress.forEach(pr => userIds.add(pr.userId));

    // Fetch Clerk user details
    const clerkUsers: Record<string, { name: string; email: string }> = {};
    for (const uid of Array.from(userIds)) {
      if (!uid) continue;
      try {
        const u = await clerkClient.users.getUser(uid);
        clerkUsers[uid] = {
          name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "User",
          email: u.emailAddresses[0]?.emailAddress ?? "",
        };
      } catch { clerkUsers[uid] = { name: uid, email: "" }; }
    }

    // Build progress map
    const progressMap: Record<string, { videoProgress: number; passed: boolean; completedAt: string | null; certificateToken: string | null }> = {};
    for (const pr of progress) {
      progressMap[pr.userId] = {
        videoProgress: pr.videoProgress,
        passed: pr.passed,
        completedAt: pr.completedAt?.toISOString() ?? null,
        certificateToken: pr.certificateToken ?? null,
      };
    }

    // Fetch access revocations for this course
    const revocations = await db.select({ userId: lmsCourseAccessRevocationsTable.userId })
      .from(lmsCourseAccessRevocationsTable)
      .where(eq(lmsCourseAccessRevocationsTable.courseId, courseId));
    const revokedUserIds = new Set(revocations.map(r => r.userId));

    const enrolleeMap: Record<string, any> = {};

    for (const m of manual) {
      const pr = progressMap[m.userId];
      enrolleeMap[m.userId] = {
        userId: m.userId,
        name: clerkUsers[m.userId]?.name ?? m.userId,
        email: clerkUsers[m.userId]?.email ?? "",
        source: "assigned",
        enrolledAt: m.createdAt.toISOString(),
        videoProgress: pr?.videoProgress ?? 0,
        passed: pr?.passed ?? false,
        completedAt: pr?.completedAt ?? null,
        certificateToken: pr?.certificateToken ?? null,
        accessRevoked: false,
      };
    }
    for (const p of paid) {
      if (!enrolleeMap[p.userId]) {
        const pr = progressMap[p.userId];
        const isRefunded = p.status === "refunded";
        enrolleeMap[p.userId] = {
          userId: p.userId,
          name: clerkUsers[p.userId]?.name ?? p.userId,
          email: clerkUsers[p.userId]?.email ?? "",
          source: isRefunded ? "refunded" : "paid",
          paymentId: p.id,
          enrolledAt: p.createdAt.toISOString(),
          videoProgress: pr?.videoProgress ?? 0,
          passed: pr?.passed ?? false,
          completedAt: pr?.completedAt ?? null,
          certificateToken: pr?.certificateToken ?? null,
          accessRevoked: isRefunded ? true : revokedUserIds.has(p.userId),
        };
      }
    }
    for (const pr of progress) {
      if (!enrolleeMap[pr.userId]) {
        enrolleeMap[pr.userId] = {
          userId: pr.userId,
          name: clerkUsers[pr.userId]?.name ?? pr.userId,
          email: clerkUsers[pr.userId]?.email ?? "",
          source: "self",
          enrolledAt: pr.startedAt.toISOString(),
          videoProgress: pr.videoProgress,
          passed: pr.passed,
          completedAt: pr.completedAt?.toISOString() ?? null,
          certificateToken: pr.certificateToken ?? null,
          accessRevoked: false,
        };
      }
    }

    const stats = {
      total: Object.keys(enrolleeMap).length,
      assigned: manual.length,
      paid: paid.length,
      completed: progress.filter(p => p.passed).length,
    };

    res.json({ enrollees: Object.values(enrolleeMap), stats });
  } catch (err) {
    console.error("GET /lms/admin/courses/:id/enrollments", err);
    res.status(500).json({ error: "Failed to fetch LMS enrollments" });
  }
});

// ── POST /lms/admin/courses/:id/enrollments/assign ───────────────────────────
router.post("/lms/admin/courses/:id/enrollments/assign", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const auth = (req as any).auth;
    const adminUserId = auth?.userId ?? "admin";
    const { emails, notes } = req.body as { emails: string | string[]; notes?: string };

    const emailList = (Array.isArray(emails) ? emails : [emails])
      .map((e: string) => e?.trim().toLowerCase()).filter(Boolean);

    if (!emailList.length) return res.status(400).json({ error: "At least one email is required" });

    const [course] = await db.select({ id: lmsCoursesTable.id }).from(lmsCoursesTable)
      .where(eq(lmsCoursesTable.id, courseId)).limit(1);
    if (!course) return res.status(404).json({ error: "Course not found" });

    const created: { email: string; userId: string }[] = [];
    const errors: { email: string; error: string }[] = [];

    for (const email of emailList) {
      try {
        const result = await clerkClient.users.getUserList({ emailAddress: [email] });
        if (!result.data.length) { errors.push({ email, error: "User not found" }); continue; }
        const user = result.data[0];

        // Add to lms_course_enrollments
        await db.insert(lmsCourseEnrollmentsTable).values({
          courseId, userId: user.id, assignedBy: adminUserId, source: "assigned", notes: notes ?? "",
        }).onConflictDoNothing();

        // Create progress record if not exists
        await db.insert(lmsUserProgressTable).values({
          userId: user.id, courseId, videoProgress: 0, quizAttempts: 0, passed: false, startedAt: new Date(),
        }).onConflictDoNothing();

        created.push({ email, userId: user.id });
      } catch (e: any) {
        errors.push({ email, error: e.message ?? "Unknown error" });
      }
    }

    res.json({ created, errors });
  } catch (err) {
    console.error("POST /lms/admin/courses/:id/enrollments/assign", err);
    res.status(500).json({ error: "Failed to assign users" });
  }
});

// ── DELETE /lms/admin/courses/:id/enrollments/:userId ────────────────────────
router.delete("/lms/admin/courses/:id/enrollments/:userId", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const userId = req.params.userId;
    await db.delete(lmsCourseEnrollmentsTable)
      .where(and(eq(lmsCourseEnrollmentsTable.courseId, courseId), eq(lmsCourseEnrollmentsTable.userId, userId)));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /lms/admin/courses/:id/enrollments/:userId", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── POST /lms/admin/courses/:id/revoke/:userId — revoke paid access ───────────
router.post("/lms/admin/courses/:id/revoke/:userId", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const userId = req.params.userId;
    const revokedBy = (req as any).userId as string;
    const { reason, paymentId } = req.body as { reason?: string; paymentId?: number };

    // Upsert: if already revoked, do nothing
    const existing = await db.select({ id: lmsCourseAccessRevocationsTable.id })
      .from(lmsCourseAccessRevocationsTable)
      .where(and(
        eq(lmsCourseAccessRevocationsTable.courseId, courseId),
        eq(lmsCourseAccessRevocationsTable.userId, userId),
      ));

    if (existing.length > 0) {
      return res.json({ ok: true, alreadyRevoked: true });
    }

    await db.insert(lmsCourseAccessRevocationsTable).values({
      courseId,
      userId,
      paymentId: paymentId ?? null,
      revokedBy,
      reason: reason ?? null,
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("POST /lms/admin/courses/:id/revoke/:userId", err);
    res.status(500).json({ error: "Failed to revoke access" });
  }
});

// ── DELETE /lms/admin/courses/:id/revoke/:userId — restore paid access ────────
router.delete("/lms/admin/courses/:id/revoke/:userId", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const userId = req.params.userId;
    await db.delete(lmsCourseAccessRevocationsTable)
      .where(and(
        eq(lmsCourseAccessRevocationsTable.courseId, courseId),
        eq(lmsCourseAccessRevocationsTable.userId, userId),
      ));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /lms/admin/courses/:id/revoke/:userId", err);
    res.status(500).json({ error: "Failed to restore access" });
  }
});

// ── GET /lms/admin/revocations ────────────────────────────────────────────────
router.get("/lms/admin/revocations", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(lmsCourseAccessRevocationsTable)
      .orderBy(desc(lmsCourseAccessRevocationsTable.revokedAt));
    res.json(rows);
  } catch (err) {
    console.error("GET /lms/admin/revocations", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── GET /lms/admin/enrollment-stats ──────────────────────────────────────────
router.get("/lms/admin/enrollment-stats", requireAdmin, async (_req, res) => {
  try {
    const assigned = await db
      .select({ courseId: lmsCourseEnrollmentsTable.courseId, cnt: count() })
      .from(lmsCourseEnrollmentsTable).groupBy(lmsCourseEnrollmentsTable.courseId);

    const paid = await db
      .select({ courseId: paymentsTable.referenceId, cnt: count() })
      .from(paymentsTable)
      .where(and(eq(paymentsTable.type, "lms_course"), eq(paymentsTable.status, "completed")))
      .groupBy(paymentsTable.referenceId);

    const completed = await db
      .select({ courseId: lmsUserProgressTable.courseId, cnt: count() })
      .from(lmsUserProgressTable)
      .where(eq(lmsUserProgressTable.passed, true))
      .groupBy(lmsUserProgressTable.courseId);

    const all = await db
      .select({ courseId: lmsUserProgressTable.courseId, cnt: count() })
      .from(lmsUserProgressTable).groupBy(lmsUserProgressTable.courseId);

    const stats: Record<number, { assigned: number; paid: number; completed: number; total: number }> = {};
    const add = (courseId: number, key: string, val: number) => {
      if (!stats[courseId]) stats[courseId] = { assigned: 0, paid: 0, completed: 0, total: 0 };
      (stats[courseId] as any)[key] = val;
    };
    assigned.forEach(r => add(r.courseId, "assigned", Number(r.cnt)));
    paid.forEach(r => add(r.courseId, "paid", Number(r.cnt)));
    completed.forEach(r => add(r.courseId, "completed", Number(r.cnt)));
    all.forEach(r => { if (!stats[r.courseId]) stats[r.courseId] = { assigned: 0, paid: 0, completed: 0, total: 0 }; stats[r.courseId].total = Number(r.cnt); });

    res.json(stats);
  } catch (err) {
    console.error("GET /lms/admin/enrollment-stats", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Spec-path: POST /api/lms/org/assign ────────────────────────────────────────
// Manager-facing endpoint: derives orgId from the authenticated user's manager
// membership. Body: { email: string | string[], courseId: number, deadline?: string }.
// ── Manager: dashboard aggregate ──────────────────────────────────────────────
// Derives the manager's org from their membership, then returns org + stats +
// enriched learners + quiz results + assignable courses in one call.
router.get("/lms/manager/dashboard", requireAuth, async (req, res) => {
  try {
    const managerId = (req as { userId: string } & typeof req).userId;

    const [managerMembership] = await db
      .select({ orgId: orgMembersTable.orgId })
      .from(orgMembersTable)
      .where(and(
        eq(orgMembersTable.userId, managerId),
        eq(orgMembersTable.role, "manager"),
        eq(orgMembersTable.status, "active"),
      ))
      .limit(1);

    if (!managerMembership)
      return res.status(403).json({ error: "You are not a manager of any organization" });

    const orgId = managerMembership.orgId;

    const [org] = await db.select().from(lmsOrgsTable).where(eq(lmsOrgsTable.id, orgId)).limit(1);

    const assignments = await db.select({
      userId: lmsAssignmentsTable.userId,
      courseId: lmsAssignmentsTable.courseId,
      deadline: lmsAssignmentsTable.deadline,
    }).from(lmsAssignmentsTable).where(eq(lmsAssignmentsTable.orgId, orgId));

    const realAssignments = assignments.filter(a => !a.userId.startsWith("pending:"));
    const pendingAssignments = assignments.filter(a => a.userId.startsWith("pending:"));

    const [learnerRow] = await db.select({ cnt: count() })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.role, "learner")));

    const now = new Date();
    let completedCount = 0;
    let overdueCount = 0;
    let progressRows: { userId: string; courseId: number; passed: boolean; lastScore: number | null; quizAttempts: number; completedAt: Date | null; startedAt: Date; videoProgress: number }[] = [];

    if (realAssignments.length > 0) {
      progressRows = await db.select({
        userId: lmsUserProgressTable.userId,
        courseId: lmsUserProgressTable.courseId,
        passed: lmsUserProgressTable.passed,
        lastScore: lmsUserProgressTable.lastScore,
        quizAttempts: lmsUserProgressTable.quizAttempts,
        completedAt: lmsUserProgressTable.completedAt,
        startedAt: lmsUserProgressTable.startedAt,
        videoProgress: lmsUserProgressTable.videoProgress,
      }).from(lmsUserProgressTable)
        .where(eq(lmsUserProgressTable.orgId, orgId));

      const passedSet = new Set(progressRows.filter(p => p.passed).map(p => `${p.userId}:${p.courseId}`));
      const overdueUserIds = new Set<string>();
      for (const a of realAssignments) {
        const passed = passedSet.has(`${a.userId}:${a.courseId}`);
        if (passed) completedCount++;
        else if (a.deadline && a.deadline < now) overdueUserIds.add(a.userId);
      }
      overdueCount = overdueUserIds.size;
    }
    for (const a of pendingAssignments) {
      if (a.deadline && a.deadline < now) overdueCount++;
    }

    const stats = {
      orgId,
      learnerCount: Number(learnerRow?.cnt ?? 0),
      totalAssigned: assignments.length,
      totalProgress: realAssignments.length,
      completedCount,
      completionRate: realAssignments.length > 0
        ? Math.round((completedCount / realAssignments.length) * 100) : 0,
      overdueCount,
    };

    // Learners with per-learner counters
    const members = await db.select().from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.role, "learner")))
      .orderBy(desc(orgMembersTable.createdAt));

    const assignmentMap = new Map<string, typeof assignments>();
    for (const a of assignments) {
      if (!assignmentMap.has(a.userId)) assignmentMap.set(a.userId, []);
      assignmentMap.get(a.userId)!.push(a);
    }
    const progressByUser = new Map<string, typeof progressRows[0][]>();
    for (const p of progressRows) {
      if (!progressByUser.has(p.userId)) progressByUser.set(p.userId, []);
      progressByUser.get(p.userId)!.push(p);
    }

    const learners = await Promise.all(members.map(async (m) => {
      let name: string | null = m.name;
      if (m.userId && !name) {
        try {
          const u = await clerkClient.users.getUser(m.userId);
          name = [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || null;
        } catch { /* ignore */ }
      }
      const userAssignments = m.userId ? (assignmentMap.get(m.userId) ?? []) : [];
      const userProgress = m.userId ? (progressByUser.get(m.userId) ?? []) : [];
      const passedCourses = new Set(userProgress.filter(p => p.passed).map(p => p.courseId));
      const completedCount = userAssignments.filter(a => passedCourses.has(a.courseId)).length;
      const overdueCount = userAssignments.filter(
        a => a.deadline && a.deadline < now && !passedCourses.has(a.courseId)
      ).length;
      const activityDates = userProgress.map(p => p.completedAt ?? p.startedAt);
      const lastActivity = activityDates.length > 0
        ? activityDates.reduce((a, b) => a > b ? a : b).toISOString()
        : null;
      return {
        ...m,
        name,
        assignedCount: userAssignments.length,
        completedCount,
        overdueCount,
        completionRate: userAssignments.length > 0
          ? Math.round((completedCount / userAssignments.length) * 100) : 0,
        lastActivity,
      };
    }));

    // Quiz results — progress rows with a score from org members
    const memberIds = members.filter(m => m.userId).map(m => m.userId as string);
    const memberEmailMap = Object.fromEntries(members.map(m => [m.userId ?? "", m.email]));
    const memberNameMap = Object.fromEntries(learners.map(l => [l.userId ?? "", l.name]));

    // Per-attempt quiz results from the dedicated attempts table
    const orgAttempts = memberIds.length > 0
      ? await db.select({
          id:          lmsQuizAttemptsTable.id,
          userId:      lmsQuizAttemptsTable.userId,
          courseId:    lmsQuizAttemptsTable.courseId,
          score:       lmsQuizAttemptsTable.score,
          passed:      lmsQuizAttemptsTable.passed,
          attemptedAt: lmsQuizAttemptsTable.attemptedAt,
        }).from(lmsQuizAttemptsTable)
          .where(sql`${lmsQuizAttemptsTable.userId} = ANY(${sql.raw(`ARRAY[${memberIds.map(id => `'${id}'`).join(",")}]::text[]`)})`)
          .orderBy(desc(lmsQuizAttemptsTable.attemptedAt))
      : [];

    const allCourseIds = [...new Set(orgAttempts.map(a => a.courseId))];
    const courses = allCourseIds.length > 0
      ? await db.select({
          id: lmsCoursesTable.id,
          titleEn: lmsCoursesTable.titleEn,
          titleAr: lmsCoursesTable.titleAr,
        }).from(lmsCoursesTable)
          .where(sql`${lmsCoursesTable.id} = ANY(${sql.raw(`ARRAY[${allCourseIds.join(",")}]::int[]`)})`)
      : [];
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    const quizResults = orgAttempts.map(a => ({
      id: a.id,
      userId: a.userId,
      userName: memberNameMap[a.userId] ?? null,
      userEmail: memberEmailMap[a.userId] ?? "",
      courseId: a.courseId,
      courseTitleEn: courseMap[a.courseId]?.titleEn ?? "",
      courseTitleAr: courseMap[a.courseId]?.titleAr ?? "",
      score: a.score,
      passed: a.passed,
      attemptedAt: a.attemptedAt.toISOString(),
    }));

    // Assignable courses
    const assignableCourses = await db.select({
      id: lmsCoursesTable.id,
      titleEn: lmsCoursesTable.titleEn,
      titleAr: lmsCoursesTable.titleAr,
      estimatedMinutes: lmsCoursesTable.estimatedMinutes,
      category: lmsCoursesTable.category,
    }).from(lmsCoursesTable)
      .where(and(eq(lmsCoursesTable.isPublished, true), eq(lmsCoursesTable.isAssignable, true)))
      .orderBy(asc(lmsCoursesTable.sortOrder));

    res.json({ org, stats, learners, quizResults, assignableCourses });
  } catch (err) {
    console.error("GET /lms/manager/dashboard", err);
    res.status(500).json({ error: "Failed to load dashboard" });
  }
});

// ── Manager: per-learner course detail ────────────────────────────────────────
router.get("/lms/manager/learner/:userId", requireAuth, async (req, res) => {
  try {
    const managerId = (req as { userId: string } & typeof req).userId;
    const targetUserId = req.params.userId;

    const [managerMembership] = await db
      .select({ orgId: orgMembersTable.orgId })
      .from(orgMembersTable)
      .where(and(
        eq(orgMembersTable.userId, managerId),
        eq(orgMembersTable.role, "manager"),
        eq(orgMembersTable.status, "active"),
      ))
      .limit(1);

    if (!managerMembership)
      return res.status(403).json({ error: "Not a manager" });

    const orgId = managerMembership.orgId;

    const learnerAssignments = await db.select({
      id: lmsAssignmentsTable.id,
      courseId: lmsAssignmentsTable.courseId,
      deadline: lmsAssignmentsTable.deadline,
      assignedAt: lmsAssignmentsTable.assignedAt,
    }).from(lmsAssignmentsTable)
      .where(and(eq(lmsAssignmentsTable.userId, targetUserId), eq(lmsAssignmentsTable.orgId, orgId)));

    const courseIds = learnerAssignments.map(a => a.courseId);
    const courses = courseIds.length > 0
      ? await db.select({
          id: lmsCoursesTable.id,
          titleEn: lmsCoursesTable.titleEn,
          titleAr: lmsCoursesTable.titleAr,
          estimatedMinutes: lmsCoursesTable.estimatedMinutes,
          thumbnailUrl: lmsCoursesTable.thumbnailUrl,
        }).from(lmsCoursesTable)
          .where(sql`${lmsCoursesTable.id} = ANY(${sql.raw(`ARRAY[${courseIds.join(",")}]::int[]`)})`)
      : [];
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    const progressRows = await db.select()
      .from(lmsUserProgressTable)
      .where(and(
        eq(lmsUserProgressTable.userId, targetUserId),
        eq(lmsUserProgressTable.orgId, orgId),
      ));
    const progressMap = Object.fromEntries(progressRows.map(p => [p.courseId, p]));

    const now = new Date();
    const detail = learnerAssignments.map(a => {
      const progress = progressMap[a.courseId] ?? null;
      const passed = progress?.passed ?? false;
      const videoProgress = progress?.videoProgress ?? 0;
      const isOverdue = !!(a.deadline && a.deadline < now && !passed);
      const status: "completed" | "overdue" | "in_progress" | "not_started" =
        passed ? "completed"
        : isOverdue ? "overdue"
        : videoProgress > 0 ? "in_progress"
        : "not_started";

      return {
        courseId: a.courseId,
        course: courseMap[a.courseId] ?? null,
        deadline: a.deadline?.toISOString() ?? null,
        assignedAt: a.assignedAt?.toISOString() ?? null,
        status,
        videoProgress,
        score: progress?.lastScore ?? null,
        attempts: progress?.quizAttempts ?? 0,
        completedAt: progress?.completedAt?.toISOString() ?? null,
        certificateToken: progress?.certificateToken ?? null,
      };
    });

    res.json(detail);
  } catch (err) {
    console.error("GET /lms/manager/learner/:userId", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Auth: my quiz history ──────────────────────────────────────────────────────
router.get("/lms/my-quiz-history", requireAuth, async (req, res) => {
  try {
    const userId = (req as { userId: string } & typeof req).userId;
    const attempts = await db.select({
      id:          lmsQuizAttemptsTable.id,
      courseId:    lmsQuizAttemptsTable.courseId,
      score:       lmsQuizAttemptsTable.score,
      passed:      lmsQuizAttemptsTable.passed,
      attemptedAt: lmsQuizAttemptsTable.attemptedAt,
    }).from(lmsQuizAttemptsTable)
      .where(eq(lmsQuizAttemptsTable.userId, userId))
      .orderBy(desc(lmsQuizAttemptsTable.attemptedAt));

    if (!attempts.length) return res.json([]);

    const courseIds = [...new Set(attempts.map(a => a.courseId))];
    const courses = await db.select({
      id: lmsCoursesTable.id,
      titleEn: lmsCoursesTable.titleEn,
      titleAr: lmsCoursesTable.titleAr,
    }).from(lmsCoursesTable)
      .where(sql`${lmsCoursesTable.id} = ANY(${sql.raw(`ARRAY[${courseIds.join(",")}]::int[]`)})`);
    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));

    const history = attempts.map(a => ({
      id: a.id,
      courseId: a.courseId,
      courseTitleEn: courseMap[a.courseId]?.titleEn ?? "",
      courseTitleAr: courseMap[a.courseId]?.titleAr ?? "",
      score: a.score,
      passed: a.passed,
      attemptedAt: a.attemptedAt.toISOString(),
    }));

    res.json(history);
  } catch (err) {
    console.error("GET /lms/my-quiz-history", err);
    res.status(500).json({ error: "Failed" });
  }
});

router.post("/lms/org/assign", requireAuth, async (req, res) => {
  try {
    const assignedBy = (req as { userId: string } & typeof req).userId;

    const [managerMembership] = await db
      .select({ orgId: orgMembersTable.orgId })
      .from(orgMembersTable)
      .where(and(
        eq(orgMembersTable.userId, assignedBy),
        eq(orgMembersTable.role, "manager"),
        eq(orgMembersTable.status, "active"),
      ))
      .limit(1);

    if (!managerMembership)
      return res.status(403).json({ error: "You are not a manager of any organization" });

    const orgId = managerMembership.orgId;

    const { email, courseId, deadline } = req.body as {
      email: string | string[];
      courseId: number;
      deadline?: string;
    };
    if (!courseId) return res.status(400).json({ error: "courseId is required" });

    const emailList = (Array.isArray(email) ? email : [email])
      .map((e: string) => e?.trim().toLowerCase()).filter(Boolean);
    if (!emailList.length) return res.status(400).json({ error: "email is required" });

    const result = await performOrgAssign({
      orgId, assignedBy, emailList, courseId,
      deadlineDate: deadline ? new Date(deadline) : null,
    });
    res.json(result);
  } catch (err) {
    console.error("POST /lms/org/assign", err);
    res.status(500).json({ error: "Failed to assign course" });
  }
});

export default router;
