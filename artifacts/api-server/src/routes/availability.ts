import { Router } from "express";
import { db } from "@workspace/db";
import { availabilityConfigTable, bookingsTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { and, eq, notInArray } from "drizzle-orm";

function hhmmToAmpm(t: string): string {
  if (t.includes(" ")) return t;
  const [hStr, mStr] = t.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${m.toString().padStart(2, "0")} ${suffix}`;
}

const router = Router();

async function getConfig() {
  const rows = await db.select().from(availabilityConfigTable).limit(1);
  if (rows.length > 0) return rows[0];
  const [created] = await db.insert(availabilityConfigTable).values({ updatedAt: new Date() }).returning();
  return created;
}

router.get("/availability", requireAdmin, async (_req, res) => {
  try {
    const config = await getConfig();
    res.json(config);
  } catch (err) {
    console.error("GET /availability", err);
    res.status(500).json({ error: "Failed to fetch availability config" });
  }
});

router.put("/availability", requireAdmin, async (req, res) => {
  try {
    const config = await getConfig();
    const { workingDays, workingHoursStart, workingHoursEnd, sessionDuration, blockedDates, blockedTimeSlots } = req.body;
    const [updated] = await db
      .update(availabilityConfigTable)
      .set({
        workingDays: workingDays ?? config.workingDays,
        workingHoursStart: workingHoursStart ?? config.workingHoursStart,
        workingHoursEnd: workingHoursEnd ?? config.workingHoursEnd,
        sessionDuration: sessionDuration ?? config.sessionDuration,
        blockedDates: blockedDates ?? config.blockedDates,
        blockedTimeSlots: blockedTimeSlots ?? config.blockedTimeSlots,
        updatedAt: new Date(),
      })
      .where(eq(availabilityConfigTable.id, config.id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PUT /availability", err);
    res.status(500).json({ error: "Failed to update availability config" });
  }
});

router.get("/availability/config/public", async (_req, res) => {
  try {
    const config = await getConfig();
    res.json({
      workingDays: config.workingDays,
      blockedDates: config.blockedDates,
    });
  } catch (err) {
    console.error("GET /availability/config/public", err);
    res.status(500).json({ error: "Failed" });
  }
});

router.get("/availability/slots", async (req, res) => {
  try {
    const { date } = req.query;
    if (!date || typeof date !== "string") {
      return res.status(400).json({ error: "date query param required (YYYY-MM-DD)" });
    }

    const config = await getConfig();

    const dateObj = new Date(`${date}T00:00:00`);
    const dayOfWeek = dateObj.getDay();

    const workingDays = (config.workingDays as number[]) ?? [1, 2, 3, 4];
    if (!workingDays.includes(dayOfWeek)) {
      return res.json({ slots: [] });
    }

    const blockedDates = (config.blockedDates as string[]) ?? [];
    if (blockedDates.includes(date)) {
      return res.json({ slots: [] });
    }

    const startTime = config.workingHoursStart ?? "09:00";
    const endTime = config.workingHoursEnd ?? "17:00";
    const duration = config.sessionDuration ?? 60;
    const blockedTimeSlots = (config.blockedTimeSlots as { date: string; time: string }[]) ?? [];

    const blockedForDate = new Set(
      blockedTimeSlots
        .filter(s => s.date === date)
        .map(s => hhmmToAmpm(s.time))
    );

    const existingBookings = await db
      .select({ time: bookingsTable.time })
      .from(bookingsTable)
      .where(
        and(
          eq(bookingsTable.date, date),
          notInArray(bookingsTable.status, ["cancelled", "completed"])
        )
      );

    const bookedSlots = new Set(existingBookings.map(b => b.time));

    const [startH, startM] = startTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    const now = new Date();
    const isToday = dateObj.toDateString() === now.toDateString();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const slots: string[] = [];
    for (let m = startMinutes; m + duration <= endMinutes; m += duration) {
      if (isToday && m <= nowMinutes + 60) continue;
      const h = Math.floor(m / 60);
      const min = m % 60;
      const suffix = h >= 12 ? "PM" : "AM";
      const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
      const timeStr = `${h12}:${min.toString().padStart(2, "0")} ${suffix}`;
      if (!bookedSlots.has(timeStr) && !blockedForDate.has(timeStr)) {
        slots.push(timeStr);
      }
    }

    res.json({ slots });
  } catch (err) {
    console.error("GET /availability/slots", err);
    res.status(500).json({ error: "Failed to compute slots" });
  }
});

export default router;
