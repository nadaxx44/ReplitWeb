import { Router } from "express";
import { db } from "@workspace/db";
import { siteMetricsTable, metricAuditLogTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, desc } from "drizzle-orm";

const MAX_METRIC_VALUE = 999_999;

const router = Router();

router.get("/metrics", async (_req, res) => {
  try {
    const metrics = await db.select().from(siteMetricsTable).orderBy(siteMetricsTable.key);
    res.json(metrics);
  } catch (err) {
    console.error("metrics GET error", err);
    res.status(500).json({ error: "Failed to fetch metrics" });
  }
});

router.get("/metrics/audit", requireAdmin, async (_req, res) => {
  try {
    const logs = await db
      .select()
      .from(metricAuditLogTable)
      .orderBy(desc(metricAuditLogTable.changedAt))
      .limit(50);
    res.json(logs);
  } catch (err) {
    console.error("metrics audit GET error", err);
    res.status(500).json({ error: "Failed to fetch audit log" });
  }
});

router.put("/metrics/:key", requireAdmin, async (req, res) => {
  try {
    const { key } = req.params;
    const { value, note } = req.body;
    const userId = (req as any).userId;

    if (typeof value !== "number" || !Number.isInteger(value)) {
      res.status(400).json({ error: "Value must be a whole number." });
      return;
    }
    if (value < 0) {
      res.status(400).json({ error: "Value cannot be negative." });
      return;
    }
    if (value > MAX_METRIC_VALUE) {
      res.status(400).json({ error: `Value cannot exceed ${MAX_METRIC_VALUE.toLocaleString()}.` });
      return;
    }

    const [current] = await db
      .select()
      .from(siteMetricsTable)
      .where(eq(siteMetricsTable.key, key));

    if (!current) {
      res.status(404).json({ error: "Metric not found." });
      return;
    }

    const [updated] = await db
      .update(siteMetricsTable)
      .set({ value, updatedAt: new Date() })
      .where(eq(siteMetricsTable.key, key))
      .returning();

    await db.insert(metricAuditLogTable).values({
      metricKey: key,
      oldValue: current.value,
      newValue: value,
      changedBy: userId,
      note: note?.trim() || null,
    });

    res.json(updated);
  } catch (err) {
    console.error("metrics PUT error", err);
    res.status(500).json({ error: "Failed to update metric." });
  }
});

export default router;
