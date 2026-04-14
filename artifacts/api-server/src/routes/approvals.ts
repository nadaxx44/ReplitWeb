import { Router } from "express";
import { db } from "@workspace/db";
import {
  contentSubmissionsTable,
  contentVersionsTable,
  hubContentTable,
  lmsCoursesTable,
} from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { getAuth } from "@clerk/express";
import { eq, desc, and, sql } from "drizzle-orm";
import { createNotification } from "./notifications";

const router = Router();

// ── Helpers ────────────────────────────────────────────────────────────────────

async function getNextVersion(contentType: string, contentId: number): Promise<number> {
  const [row] = await db
    .select({ max: sql<number>`COALESCE(MAX(${contentVersionsTable.version}), 0)` })
    .from(contentVersionsTable)
    .where(
      and(
        eq(contentVersionsTable.contentType, contentType),
        eq(contentVersionsTable.contentId, contentId),
      ),
    );
  return (row?.max ?? 0) + 1;
}

async function saveVersion(
  contentType: string,
  contentId: number,
  data: Record<string, unknown>,
  createdBy: string,
  submissionId?: number,
): Promise<void> {
  const version = await getNextVersion(contentType, contentId);
  await db.insert(contentVersionsTable).values({
    contentType,
    contentId,
    version,
    data,
    createdBy,
    submissionId: submissionId ?? null,
  });
}

// ── Public: pending count ──────────────────────────────────────────────────────
router.get("/approvals/count", requireAdmin, async (_req, res) => {
  try {
    const [row] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(contentSubmissionsTable)
      .where(eq(contentSubmissionsTable.status, "pending"));
    res.json({ count: Number(row?.count ?? 0) });
  } catch (err) {
    console.error("approvals count error", err);
    res.json({ count: 0 });
  }
});

// ── Admin: list submissions ────────────────────────────────────────────────────
router.get("/approvals", requireAdmin, async (req, res) => {
  try {
    const status = (req.query.status as string) || "pending";
    const contentType = req.query.contentType as string | undefined;

    const conditions = [eq(contentSubmissionsTable.status, status)];
    if (contentType) conditions.push(eq(contentSubmissionsTable.contentType, contentType));

    const rows = await db
      .select()
      .from(contentSubmissionsTable)
      .where(and(...conditions))
      .orderBy(desc(contentSubmissionsTable.submittedAt));

    res.json(rows);
  } catch (err) {
    console.error("approvals GET error", err);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});

// ── Admin: single submission ───────────────────────────────────────────────────
router.get("/approvals/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    const [row] = await db
      .select()
      .from(contentSubmissionsTable)
      .where(eq(contentSubmissionsTable.id, id));
    if (!row) { res.status(404).json({ error: "Not found" }); return; }
    res.json(row);
  } catch (err) {
    console.error("approval GET/:id error", err);
    res.status(500).json({ error: "Failed to fetch submission" });
  }
});

// ── Logged-in user: submit content for approval ───────────────────────────────
router.post("/approvals/submit", async (req, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const { contentType, contentId, action, proposedData, previousData } = req.body ?? {};

  const VALID_TYPES = ["hub", "course", "roadmap"];
  const VALID_ACTIONS = ["create", "edit", "delete"];

  if (!VALID_TYPES.includes(contentType)) {
    res.status(400).json({ error: "Invalid contentType" });
    return;
  }
  if (!VALID_ACTIONS.includes(action)) {
    res.status(400).json({ error: "Invalid action" });
    return;
  }
  if (!proposedData || typeof proposedData !== "object") {
    res.status(400).json({ error: "proposedData is required" });
    return;
  }

  try {
    const [submission] = await db
      .insert(contentSubmissionsTable)
      .values({
        contentType,
        contentId: contentId ?? null,
        action,
        status: "pending",
        submittedBy: auth.userId,
        proposedData,
        previousData: previousData ?? null,
      })
      .returning();

    res.status(201).json(submission);
  } catch (err) {
    console.error("approvals submit error", err);
    res.status(500).json({ error: "Failed to submit" });
  }
});

// ── Admin: approve submission ──────────────────────────────────────────────────
router.post("/approvals/:id/approve", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const adminId = (req as any).userId as string;
  const { note } = req.body ?? {};

  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }

  try {
    const [submission] = await db
      .select()
      .from(contentSubmissionsTable)
      .where(eq(contentSubmissionsTable.id, id));

    if (!submission) { res.status(404).json({ error: "Submission not found" }); return; }
    if (submission.status !== "pending") {
      res.status(409).json({ error: "Submission is not pending" });
      return;
    }

    const proposed = submission.proposedData as Record<string, unknown>;

    // Apply the approved change to the live table
    if (submission.contentType === "hub") {
      if (submission.action === "create") {
        const [created] = await db.insert(hubContentTable).values(proposed as any).returning();
        await saveVersion("hub", created.id, { ...created }, adminId, id);
      } else if (submission.action === "edit" && submission.contentId) {
        const [current] = await db
          .select()
          .from(hubContentTable)
          .where(eq(hubContentTable.id, submission.contentId!));
        if (current) {
          await saveVersion("hub", submission.contentId!, { ...current } as Record<string, unknown>, adminId, id);
        }
        await db
          .update(hubContentTable)
          .set({ ...proposed as any, updatedAt: new Date() })
          .where(eq(hubContentTable.id, submission.contentId!));
      } else if (submission.action === "delete" && submission.contentId) {
        const [current] = await db
          .select()
          .from(hubContentTable)
          .where(eq(hubContentTable.id, submission.contentId!));
        if (current) {
          await saveVersion("hub", submission.contentId!, { ...current } as Record<string, unknown>, adminId, id);
          await db.delete(hubContentTable).where(eq(hubContentTable.id, submission.contentId!));
        }
      }
    } else if (submission.contentType === "course") {
      if (submission.action === "create") {
        const [created] = await db.insert(lmsCoursesTable).values(proposed as any).returning();
        await saveVersion("course", created.id, { ...created }, adminId, id);
      } else if (submission.action === "edit" && submission.contentId) {
        const [current] = await db
          .select()
          .from(lmsCoursesTable)
          .where(eq(lmsCoursesTable.id, submission.contentId!));
        if (current) {
          await saveVersion("course", submission.contentId!, { ...current } as Record<string, unknown>, adminId, id);
        }
        await db
          .update(lmsCoursesTable)
          .set({ ...proposed as any, updatedAt: new Date() })
          .where(eq(lmsCoursesTable.id, submission.contentId!));
      } else if (submission.action === "delete" && submission.contentId) {
        const [current] = await db
          .select()
          .from(lmsCoursesTable)
          .where(eq(lmsCoursesTable.id, submission.contentId!));
        if (current) {
          await saveVersion("course", submission.contentId!, { ...current } as Record<string, unknown>, adminId, id);
          await db.delete(lmsCoursesTable).where(eq(lmsCoursesTable.id, submission.contentId!));
        }
      }
    }

    // Mark as approved
    const [updated] = await db
      .update(contentSubmissionsTable)
      .set({
        status: "approved",
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNote: note || null,
      })
      .where(eq(contentSubmissionsTable.id, id))
      .returning();

    if (submission.submittedBy) {
      createNotification({
        userId: submission.submittedBy,
        type: "content",
        title: "Content Submission Approved",
        titleAr: "تمت الموافقة على المحتوى المقدم",
        message: `Your ${submission.contentType} submission has been approved.${note ? ` Note: ${note}` : ""}`,
        messageAr: `تمت الموافقة على مقدمتك من نوع ${submission.contentType}.${note ? ` ملاحظة: ${note}` : ""}`,
        link: "/admin",
      });
    }

    res.json(updated);
  } catch (err) {
    console.error("approvals approve error", err);
    res.status(500).json({ error: "Failed to approve submission" });
  }
});

// ── Admin: reject submission ───────────────────────────────────────────────────
router.post("/approvals/:id/reject", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const adminId = (req as any).userId as string;
  const { note } = req.body ?? {};

  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }

  try {
    const [submission] = await db
      .select()
      .from(contentSubmissionsTable)
      .where(eq(contentSubmissionsTable.id, id));

    if (!submission) { res.status(404).json({ error: "Submission not found" }); return; }
    if (submission.status !== "pending") {
      res.status(409).json({ error: "Submission is not pending" });
      return;
    }

    const [updated] = await db
      .update(contentSubmissionsTable)
      .set({
        status: "rejected",
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNote: note || null,
      })
      .where(eq(contentSubmissionsTable.id, id))
      .returning();

    if (submission.submittedBy) {
      createNotification({
        userId: submission.submittedBy,
        type: "content",
        title: "Content Submission Rejected",
        titleAr: "تم رفض المحتوى المقدم",
        message: `Your ${submission.contentType} submission was not approved.${note ? ` Reason: ${note}` : ""}`,
        messageAr: `لم تتم الموافقة على مقدمتك من نوع ${submission.contentType}.${note ? ` السبب: ${note}` : ""}`,
        link: "/admin",
      });
    }

    res.json(updated);
  } catch (err) {
    console.error("approvals reject error", err);
    res.status(500).json({ error: "Failed to reject submission" });
  }
});

// ── Admin: version history ─────────────────────────────────────────────────────
router.get("/versions/:contentType/:contentId", requireAdmin, async (req, res) => {
  const { contentType, contentId } = req.params;
  const id = parseInt(contentId, 10);
  if (!id) { res.status(400).json({ error: "Invalid contentId" }); return; }

  try {
    const rows = await db
      .select()
      .from(contentVersionsTable)
      .where(
        and(
          eq(contentVersionsTable.contentType, contentType),
          eq(contentVersionsTable.contentId, id),
        ),
      )
      .orderBy(desc(contentVersionsTable.version));
    res.json(rows);
  } catch (err) {
    console.error("versions GET error", err);
    res.status(500).json({ error: "Failed to fetch versions" });
  }
});

// ── Admin: revert to a version ────────────────────────────────────────────────
router.post("/versions/:contentType/:contentId/revert/:versionId", requireAdmin, async (req, res) => {
  const { contentType, contentId, versionId } = req.params;
  const contentIdNum = parseInt(contentId, 10);
  const versionIdNum = parseInt(versionId, 10);
  const adminId = (req as any).userId as string;

  if (!contentIdNum || !versionIdNum) {
    res.status(400).json({ error: "Invalid ids" });
    return;
  }

  try {
    const [versionRow] = await db
      .select()
      .from(contentVersionsTable)
      .where(eq(contentVersionsTable.id, versionIdNum));

    if (!versionRow || versionRow.contentType !== contentType || versionRow.contentId !== contentIdNum) {
      res.status(404).json({ error: "Version not found" });
      return;
    }

    const restoredData = versionRow.data as Record<string, unknown>;
    const { id: _id, createdAt: _ca, updatedAt: _ua, ...patchData } = restoredData as any;

    if (contentType === "hub") {
      const [current] = await db
        .select()
        .from(hubContentTable)
        .where(eq(hubContentTable.id, contentIdNum));
      if (!current) { res.status(404).json({ error: "Content not found" }); return; }
      await saveVersion("hub", contentIdNum, { ...current } as Record<string, unknown>, adminId);
      await db
        .update(hubContentTable)
        .set({ ...patchData, updatedAt: new Date() })
        .where(eq(hubContentTable.id, contentIdNum));
    } else if (contentType === "course") {
      const [current] = await db
        .select()
        .from(lmsCoursesTable)
        .where(eq(lmsCoursesTable.id, contentIdNum));
      if (!current) { res.status(404).json({ error: "Content not found" }); return; }
      await saveVersion("course", contentIdNum, { ...current } as Record<string, unknown>, adminId);
      await db
        .update(lmsCoursesTable)
        .set({ ...patchData, updatedAt: new Date() })
        .where(eq(lmsCoursesTable.id, contentIdNum));
    } else {
      res.status(400).json({ error: "Unsupported contentType for revert" });
      return;
    }

    res.json({ ok: true, revertedToVersion: versionRow.version });
  } catch (err) {
    console.error("versions revert error", err);
    res.status(500).json({ error: "Failed to revert" });
  }
});

// ── Export saveVersion for use in other routes ────────────────────────────────
export { saveVersion };
export default router;
