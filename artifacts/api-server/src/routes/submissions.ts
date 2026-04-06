import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, contactSubmissions } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/submissions/bookings", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(bookingsTable)
      .orderBy(desc(bookingsTable.createdAt));
    res.json(rows);
  } catch (err) {
    console.error("GET /submissions/bookings error", err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

router.patch("/submissions/bookings/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;
    const VALID = ["pending", "confirmed", "cancelled", "completed"];
    if (!VALID.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${VALID.join(", ")}` });
    }
    const [updated] = await db
      .update(bookingsTable)
      .set({ status })
      .where(eq(bookingsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Booking not found" });
    res.json(updated);
  } catch (err) {
    console.error("PATCH /submissions/bookings/:id/status error", err);
    res.status(500).json({ error: "Failed to update booking status" });
  }
});

router.get("/submissions/contacts", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(contactSubmissions)
      .orderBy(desc(contactSubmissions.createdAt));
    res.json(rows);
  } catch (err) {
    console.error("GET /submissions/contacts error", err);
    res.status(500).json({ error: "Failed to fetch contact submissions" });
  }
});

router.patch("/submissions/contacts/:id/read", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { isRead } = req.body;
    const [updated] = await db
      .update(contactSubmissions)
      .set({ isRead: Boolean(isRead) })
      .where(eq(contactSubmissions.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Submission not found" });
    res.json(updated);
  } catch (err) {
    console.error("PATCH /submissions/contacts/:id/read error", err);
    res.status(500).json({ error: "Failed to update submission" });
  }
});

export default router;
