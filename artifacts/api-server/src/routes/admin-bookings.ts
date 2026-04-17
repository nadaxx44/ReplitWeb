import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, bookableServicesTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, and, desc, count as countFn } from "drizzle-orm";
import {
  sendBookingRescheduledEmail,
  sendBookingCancelledEmails,
} from "../lib/sendBookingEmail";

function hhmmToAmpm(t: string): string {
  if (!t || t.includes(" ")) return t;
  const [hStr, mStr] = t.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${m.toString().padStart(2, "0")} ${suffix}`;
}

const router = Router();

router.get("/admin/bookings", requireAdmin, async (req, res) => {
  try {
    const { serviceId, date, status, page, limit } = req.query;
    const pageNum = Math.max(1, parseInt((page as string) || "1", 10));
    const limitNum = Math.min(100, Math.max(1, parseInt((limit as string) || "50", 10)));
    const offset = (pageNum - 1) * limitNum;

    const conditions: ReturnType<typeof eq>[] = [];

    if (status && typeof status === "string") {
      conditions.push(eq(bookingsTable.status, status));
    }
    if (date && typeof date === "string") {
      conditions.push(eq(bookingsTable.date, date));
    }
    if (serviceId) {
      const sid = parseInt(serviceId as string, 10);
      if (!isNaN(sid)) conditions.push(eq(bookingsTable.serviceId, sid));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select()
        .from(bookingsTable)
        .where(where)
        .orderBy(desc(bookingsTable.createdAt))
        .limit(limitNum)
        .offset(offset),
      db
        .select({ total: countFn() })
        .from(bookingsTable)
        .where(where),
    ]);

    res.json({
      data: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: Number(total),
        totalPages: Math.ceil(Number(total) / limitNum),
      },
    });
  } catch (err) {
    console.error("GET /admin/bookings", err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

router.patch("/admin/bookings/:id/reschedule", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { date, time } = req.body;
    if (!date || !time) return res.status(400).json({ error: "date and time required" });

    const normalizedTime = hhmmToAmpm(time);
    const [updated] = await db
      .update(bookingsTable)
      .set({ date, time: normalizedTime, status: "rescheduled", rescheduledAt: new Date() })
      .where(eq(bookingsTable.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Booking not found" });

    const serviceName = updated.service ?? (await getServiceName(updated.serviceId));
    sendBookingRescheduledEmail({
      name: updated.name,
      email: updated.email,
      service: serviceName,
      date: updated.date,
      time: updated.time,
      notes: updated.notes,
      bookingId: updated.id,
    }).catch(e => console.error("Reschedule email error", e));

    res.json(updated);
  } catch (err) {
    console.error("PATCH /admin/bookings/:id/reschedule", err);
    res.status(500).json({ error: "Failed to reschedule booking" });
  }
});

router.patch("/admin/bookings/:id/cancel", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [updated] = await db
      .update(bookingsTable)
      .set({ status: "cancelled" })
      .where(eq(bookingsTable.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Booking not found" });

    const serviceName = updated.service ?? (await getServiceName(updated.serviceId));
    sendBookingCancelledEmails({
      name: updated.name,
      email: updated.email,
      service: serviceName,
      date: updated.date,
      time: updated.time,
      notes: updated.notes,
      bookingId: updated.id,
    }).catch(e => console.error("Cancellation email error", e));

    res.json(updated);
  } catch (err) {
    console.error("PATCH /admin/bookings/:id/cancel", err);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
});

router.patch("/admin/bookings/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { status } = req.body;
    const VALID = ["pending", "confirmed", "rescheduled", "cancelled", "completed"];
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
    console.error("PATCH /admin/bookings/:id/status", err);
    res.status(500).json({ error: "Failed to update booking status" });
  }
});

async function getServiceName(serviceId: number | null | undefined): Promise<string> {
  if (!serviceId) return "Consulting Session";
  try {
    const [row] = await db.select({ name: bookableServicesTable.name })
      .from(bookableServicesTable)
      .where(eq(bookableServicesTable.id, serviceId));
    return row?.name ?? "Consulting Session";
  } catch {
    return "Consulting Session";
  }
}

export default router;
