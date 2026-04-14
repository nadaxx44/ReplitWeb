import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { db } from "@workspace/db";
import { siteMetricsTable, metricAuditLogTable, beneficiaryEventsTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { securityLog } from "../middlewares/requireAdmin";
import { eq, desc, gt, countDistinct, sql } from "drizzle-orm";

const VALID_EVENTS = new Set([
  "user_registered",
  "quiz_started",
  "quiz_completed",
  "course_started",
  "course_completed",
  "content_viewed",
  "resource_downloaded",
]);

interface BeneficiaryStats {
  total: number;
  last7Days: number;
  last30Days: number;
  cachedAt: number;
}

let beneficiaryCache: BeneficiaryStats | null = null;
const CACHE_TTL_MS = 60_000;

async function computeBeneficiaries(): Promise<BeneficiaryStats> {
  const now = Date.now();
  if (beneficiaryCache && now - beneficiaryCache.cachedAt < CACHE_TTL_MS) {
    return beneficiaryCache;
  }

  const [totalRow] = await db
    .select({ count: countDistinct(sql`COALESCE(${beneficiaryEventsTable.userId}, ${beneficiaryEventsTable.sessionId})`) })
    .from(beneficiaryEventsTable);

  const ago7 = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const ago30 = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [row7] = await db
    .select({ count: countDistinct(sql`COALESCE(${beneficiaryEventsTable.userId}, ${beneficiaryEventsTable.sessionId})`) })
    .from(beneficiaryEventsTable)
    .where(gt(beneficiaryEventsTable.createdAt, ago7));

  const [row30] = await db
    .select({ count: countDistinct(sql`COALESCE(${beneficiaryEventsTable.userId}, ${beneficiaryEventsTable.sessionId})`) })
    .from(beneficiaryEventsTable)
    .where(gt(beneficiaryEventsTable.createdAt, ago30));

  beneficiaryCache = {
    total: Number(totalRow?.count ?? 0),
    last7Days: Number(row7?.count ?? 0),
    last30Days: Number(row30?.count ?? 0),
    cachedAt: now,
  };

  return beneficiaryCache;
}

const MAX_METRIC_VALUE = 999_999;
const MAX_NOTE_LENGTH = 500;
const HTML_TAG_RE = /<[^>]*>/g;

function stripHtml(input: string): string {
  return input.replace(HTML_TAG_RE, "").trim();
}

const auditLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again in 15 minutes." },
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many update requests. Please wait before trying again." },
});

const rollbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many rollback requests. Please wait before trying again." },
});

const router = Router();

router.get("/metrics/beneficiaries", async (_req, res) => {
  try {
    const stats = await computeBeneficiaries();
    res.json({ total: stats.total, last7Days: stats.last7Days, last30Days: stats.last30Days });
  } catch (err) {
    console.error("beneficiaries GET error", err);
    res.json({ total: 0, last7Days: 0, last30Days: 0 });
  }
});

const eventLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many event requests." },
});

router.post("/events/beneficiary", eventLimiter, async (req, res) => {
  const { userId, sessionId, eventType } = req.body ?? {};

  if (!eventType || !VALID_EVENTS.has(eventType)) {
    res.status(400).json({ error: "Invalid or missing eventType" });
    return;
  }
  if (!userId && !sessionId) {
    res.status(400).json({ error: "userId or sessionId is required" });
    return;
  }

  try {
    await db.insert(beneficiaryEventsTable).values({
      userId: userId ?? null,
      sessionId: sessionId ?? null,
      eventType,
    });
    beneficiaryCache = null;
    res.json({ ok: true });
  } catch (err) {
    console.error("beneficiary event POST error", err);
    res.status(500).json({ error: "Failed to record event" });
  }
});

router.get("/metrics", async (_req, res) => {
  try {
    const metrics = await db.select().from(siteMetricsTable).orderBy(siteMetricsTable.key);
    res.json(metrics);
  } catch (err) {
    console.error("metrics GET error", err);
    res.status(500).json({ error: "Failed to fetch metrics" });
  }
});

router.get("/metrics/audit", auditLimiter, requireAdmin, async (_req, res) => {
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

router.put("/metrics/:key", writeLimiter, requireAdmin, async (req, res) => {
  const userId = (req as any).userId;
  const { key } = req.params;

  try {
    const { value, note: rawNote } = req.body;

    if (typeof value !== "number" || !Number.isInteger(value)) {
      securityLog("METRIC_UPDATE_REJECTED", {
        reason: "non_integer_value",
        userId,
        key,
        value,
      });
      res.status(400).json({ error: "Value must be a whole number." });
      return;
    }
    if (value < 0) {
      securityLog("METRIC_UPDATE_REJECTED", {
        reason: "negative_value",
        userId,
        key,
        value,
      });
      res.status(400).json({ error: "Value cannot be negative." });
      return;
    }
    if (value > MAX_METRIC_VALUE) {
      securityLog("METRIC_UPDATE_REJECTED", {
        reason: "value_exceeds_max",
        userId,
        key,
        value,
        max: MAX_METRIC_VALUE,
      });
      res
        .status(400)
        .json({ error: `Value cannot exceed ${MAX_METRIC_VALUE.toLocaleString()}.` });
      return;
    }

    let note: string | null = null;
    if (rawNote && typeof rawNote === "string") {
      const sanitized = stripHtml(rawNote);
      if (sanitized.length > MAX_NOTE_LENGTH) {
        res.status(400).json({
          error: `Note cannot exceed ${MAX_NOTE_LENGTH} characters.`,
        });
        return;
      }
      note = sanitized || null;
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
      note,
    });

    res.json(updated);
  } catch (err) {
    securityLog("METRIC_UPDATE_ERROR", { userId, key, error: String(err) });
    console.error("metrics PUT error", err);
    res.status(500).json({ error: "Failed to update metric." });
  }
});

router.post("/metrics/:key/rollback", rollbackLimiter, requireAdmin, async (req, res) => {
  const userId = (req as any).userId;
  const { key } = req.params;
  const { auditId } = req.body;

  if (typeof auditId !== "number" || !Number.isInteger(auditId)) {
    res.status(400).json({ error: "auditId must be an integer." });
    return;
  }

  try {
    const [entry] = await db
      .select()
      .from(metricAuditLogTable)
      .where(eq(metricAuditLogTable.id, auditId));

    if (!entry || entry.metricKey !== key) {
      res.status(404).json({ error: "Audit entry not found for this metric." });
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

    const restoredValue = entry.oldValue;

    const [updated] = await db
      .update(siteMetricsTable)
      .set({ value: restoredValue, updatedAt: new Date() })
      .where(eq(siteMetricsTable.key, key))
      .returning();

    await db.insert(metricAuditLogTable).values({
      metricKey: key,
      oldValue: current.value,
      newValue: restoredValue,
      changedBy: userId,
      note: `Rollback — restored from ${current.value} to ${restoredValue} (audit #${auditId})`,
    });

    securityLog("METRIC_ROLLBACK", {
      userId,
      key,
      from: current.value,
      to: restoredValue,
      auditId,
    });

    res.json(updated);
  } catch (err) {
    securityLog("METRIC_ROLLBACK_ERROR", { userId, key, auditId, error: String(err) });
    console.error("metrics rollback error", err);
    res.status(500).json({ error: "Failed to rollback metric." });
  }
});

export default router;
