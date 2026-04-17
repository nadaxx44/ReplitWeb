import { Router } from "express";
import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { clerkClient } from "@clerk/express";
import { eq, and, desc, sql, asc } from "drizzle-orm";

export async function createNotification(data: {
  userId: string;
  type: string;
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  link?: string;
}) {
  try {
    const [row] = await db.insert(notificationsTable).values({
      userId: data.userId,
      type: data.type,
      title: data.title,
      titleAr: data.titleAr,
      message: data.message,
      messageAr: data.messageAr,
      link: data.link ?? null,
    }).returning();
    return row;
  } catch (e) {
    console.error("createNotification failed:", e);
  }
}

const router = Router();

router.get("/notifications", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const rows = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userId, userId))
      .orderBy(desc(notificationsTable.createdAt))
      .limit(60);
    res.json(rows);
  } catch (err) {
    console.error("GET /notifications", err);
    res.status(500).json({ error: "Failed" });
  }
});

router.get("/notifications/unread-count", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const [row] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(notificationsTable)
      .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)));
    res.json({ count: Number(row?.count ?? 0) });
  } catch (err) {
    console.error("GET /notifications/unread-count", err);
    res.status(500).json({ error: "Failed" });
  }
});

router.patch("/notifications/read-all", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    await db
      .update(notificationsTable)
      .set({ isRead: true })
      .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)));
    res.json({ success: true });
  } catch (err) {
    console.error("PATCH /notifications/read-all", err);
    res.status(500).json({ error: "Failed" });
  }
});

router.patch("/notifications/:id/read", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const id = parseInt(req.params.id, 10);
    const [updated] = await db
      .update(notificationsTable)
      .set({ isRead: true })
      .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, userId)))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error("PATCH /notifications/:id/read", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: get all notifications (paginated; default limit=1000, offset=0) ────
router.get("/notifications/admin/all", requireAdmin, async (req, res) => {
  try {
    const limit  = Math.min(parseInt((req.query.limit  as string) ?? "1000", 10) || 1000, 5000);
    const offset = Math.max(parseInt((req.query.offset as string) ?? "0",    10) || 0,    0);
    const rows = await db
      .select()
      .from(notificationsTable)
      .orderBy(desc(notificationsTable.createdAt))
      .limit(limit)
      .offset(offset);
    res.json(rows);
  } catch (err) {
    console.error("GET /notifications/admin/all", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: send notification to a specific user ───────────────────────────────
router.post("/notifications/admin/send", requireAdmin, async (req, res) => {
  try {
    const { userId, title, titleAr, message, messageAr, type } = req.body as {
      userId: string; title: string; titleAr?: string; message: string; messageAr?: string; type?: string;
    };
    if (!userId || !title || !message) {
      return res.status(400).json({ error: "userId, title, and message are required" });
    }
    const [row] = await db.insert(notificationsTable).values({
      userId,
      type: type ?? "system",
      title,
      titleAr: titleAr ?? title,
      message,
      messageAr: messageAr ?? message,
    }).returning();
    res.json(row);
  } catch (err) {
    console.error("POST /notifications/admin/send", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: broadcast notification to all users ────────────────────────────────
// User IDs are collected from two sources and merged:
//   1. Distinct userId values already in notificationsTable (DB-based, efficient)
//   2. Clerk user list pagination (catches users who have no prior notifications)
// Both sources yield Clerk user IDs since the platform uses Clerk for auth.
router.post("/notifications/admin/broadcast", requireAdmin, async (req, res) => {
  try {
    const { title, titleAr, message, messageAr, type } = req.body as {
      title: string; titleAr?: string; message: string; messageAr?: string; type?: string;
    };
    if (!title || !message) {
      return res.status(400).json({ error: "title and message are required" });
    }

    // Source 1: distinct user IDs already known in the notifications table (DB-based)
    const dbRows = await db
      .selectDistinct({ userId: notificationsTable.userId })
      .from(notificationsTable)
      .orderBy(asc(notificationsTable.userId));
    const dbUserIds = new Set(dbRows.map(r => r.userId));

    // Source 2: paginate Clerk user list to include users with no prior notifications
    const PAGE_SIZE = 500;
    let offset = 0;
    for (;;) {
      const page = await clerkClient.users.getUserList({ limit: PAGE_SIZE, offset });
      page.data.forEach(u => dbUserIds.add(u.id));
      if (page.data.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    const allUserIds = [...dbUserIds];
    if (allUserIds.length === 0) {
      return res.json({ sent: 0 });
    }

    // Insert in chunks of 500 to stay within DB parameter limits
    const CHUNK = 500;
    for (let i = 0; i < allUserIds.length; i += CHUNK) {
      const chunk = allUserIds.slice(i, i + CHUNK);
      await db.insert(notificationsTable).values(
        chunk.map(uid => ({
          userId: uid,
          type: type ?? "system",
          title,
          titleAr: titleAr ?? title,
          message,
          messageAr: messageAr ?? message,
        }))
      );
    }

    res.json({ sent: allUserIds.length });
  } catch (err) {
    console.error("POST /notifications/admin/broadcast", err);
    res.status(500).json({ error: "Failed to broadcast" });
  }
});

export default router;
