import { Router } from "express";
import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { clerkClient } from "@clerk/express";
import { eq, and, desc, sql } from "drizzle-orm";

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

// ── Admin: get all notifications ─────────────────────────────────────────────
router.get("/notifications/admin/all", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(notificationsTable)
      .orderBy(desc(notificationsTable.createdAt))
      .limit(500);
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
router.post("/notifications/admin/broadcast", requireAdmin, async (req, res) => {
  try {
    const { title, titleAr, message, messageAr, type } = req.body as {
      title: string; titleAr?: string; message: string; messageAr?: string; type?: string;
    };
    if (!title || !message) {
      return res.status(400).json({ error: "title and message are required" });
    }

    // Get all Clerk users and insert a notification for each
    const clerkUsers = await clerkClient.users.getUserList({ limit: 500 });
    const userIds = clerkUsers.data.map(u => u.id);

    if (userIds.length === 0) {
      return res.json({ sent: 0 });
    }

    await db.insert(notificationsTable).values(
      userIds.map(uid => ({
        userId: uid,
        type: type ?? "system",
        title,
        titleAr: titleAr ?? title,
        message,
        messageAr: messageAr ?? message,
      }))
    );

    res.json({ sent: userIds.length });
  } catch (err) {
    console.error("POST /notifications/admin/broadcast", err);
    res.status(500).json({ error: "Failed to broadcast" });
  }
});

export default router;
