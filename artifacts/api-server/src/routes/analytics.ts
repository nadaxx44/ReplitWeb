import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { db } from "@workspace/db";
import { requireAdmin } from "../middlewares/requireAdmin";
import { sql } from "drizzle-orm";

const ALLOWED_EVENTS = new Set([
  "page_view", "service_click", "quiz_start", "quiz_complete",
  "survey_start", "survey_complete", "cta_click", "booking_start",
  "booking_submit", "content_view",
]);

const trackLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests" },
});

const analyticsRouter = Router();

analyticsRouter.post("/event", trackLimiter, async (req, res) => {
  const { eventType, page, metadata, sessionId, userId } = req.body;
  if (!eventType || typeof eventType !== "string" || !ALLOWED_EVENTS.has(eventType)) {
    res.status(400).json({ error: "Invalid event type" });
    return;
  }
  try {
    await db.execute(sql`
      INSERT INTO analytics_events (event_type, page, metadata, session_id, user_id)
      VALUES (${eventType}, ${typeof page === "string" ? page.slice(0, 255) : null},
              ${metadata && typeof metadata === "object" ? JSON.stringify(metadata) : null}::jsonb,
              ${typeof sessionId === "string" ? sessionId.slice(0, 128) : null},
              ${typeof userId === "string" ? userId.slice(0, 128) : null})
    `);
    res.status(201).json({ ok: true });
  } catch {
    res.status(500).json({ error: "Failed to record event" });
  }
});

function pct(n: number, d: number): number {
  if (!d) return 0;
  return Math.round((n / d) * 100);
}

function resolveRange(
  range: string,
  fromStr?: string,
  toStr?: string,
): { start: Date; end: Date } {
  const end = toStr ? new Date(toStr + "T23:59:59") : new Date();
  let start: Date;
  switch (range) {
    case "today":
      start = new Date(new Date().setHours(0, 0, 0, 0));
      break;
    case "7d":
      start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      break;
    case "custom":
      start = fromStr
        ? new Date(fromStr + "T00:00:00")
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      break;
    default:
      start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }
  return { start, end };
}

analyticsRouter.get("/summary", requireAdmin, async (req, res) => {
  const range = (req.query.range as string) || "30d";
  const { start, end } = resolveRange(
    range,
    req.query.from as string | undefined,
    req.query.to as string | undefined,
  );

  try {
    const [
      todayRows, pageViewRows, quizRows, surveyRows, bookingRows,
      serviceRows, ctaRows, recentRows, dailyTrendRows, funnelRows, serviceBreakdownRows,
    ] = await Promise.all([

      // Today (always real-time current day)
      db.execute(sql`
        SELECT COUNT(*)::int AS total, COUNT(DISTINCT session_id)::int AS unique_sessions
        FROM analytics_events WHERE created_at >= CURRENT_DATE
      `),

      // Page views in range
      db.execute(sql`
        SELECT page, COUNT(*)::int AS total, COUNT(DISTINCT session_id)::int AS unique_sessions
        FROM analytics_events
        WHERE event_type = 'page_view' AND created_at >= ${start} AND created_at <= ${end}
        GROUP BY page ORDER BY total DESC LIMIT 20
      `),

      // Quiz performance in range
      db.execute(sql`
        SELECT
          COUNT(*) FILTER (WHERE event_type = 'quiz_start')::int    AS starts,
          COUNT(*) FILTER (WHERE event_type = 'quiz_complete')::int AS completions,
          ROUND(AVG(CASE WHEN event_type = 'quiz_complete'
            THEN (metadata->>'percentage')::numeric END))::int      AS avg_score
        FROM analytics_events
        WHERE event_type IN ('quiz_start','quiz_complete')
          AND created_at >= ${start} AND created_at <= ${end}
      `),

      // Survey performance in range
      db.execute(sql`
        SELECT
          COUNT(*) FILTER (WHERE event_type = 'survey_start')::int    AS starts,
          COUNT(*) FILTER (WHERE event_type = 'survey_complete')::int AS completions,
          ROUND(AVG(CASE WHEN event_type = 'survey_complete'
            THEN (metadata->>'score')::numeric END) * 25)::int        AS avg_pct
        FROM analytics_events
        WHERE event_type IN ('survey_start','survey_complete')
          AND created_at >= ${start} AND created_at <= ${end}
      `),

      // Booking in range
      db.execute(sql`
        SELECT
          COUNT(*) FILTER (WHERE event_type = 'booking_start')::int  AS starts,
          COUNT(*) FILTER (WHERE event_type = 'booking_submit')::int AS submits
        FROM analytics_events
        WHERE event_type IN ('booking_start','booking_submit')
          AND created_at >= ${start} AND created_at <= ${end}
      `),

      // Top services in range
      db.execute(sql`
        SELECT metadata->>'service' AS service, COUNT(*)::int AS clicks
        FROM analytics_events
        WHERE event_type = 'service_click' AND metadata->>'service' IS NOT NULL
          AND created_at >= ${start} AND created_at <= ${end}
        GROUP BY metadata->>'service' ORDER BY clicks DESC LIMIT 10
      `),

      // Top CTAs in range
      db.execute(sql`
        SELECT metadata->>'label' AS label, COUNT(*)::int AS clicks
        FROM analytics_events
        WHERE event_type = 'cta_click' AND metadata->>'label' IS NOT NULL
          AND created_at >= ${start} AND created_at <= ${end}
        GROUP BY metadata->>'label' ORDER BY clicks DESC LIMIT 10
      `),

      // Recent 50 events (always unfiltered)
      db.execute(sql`
        SELECT id, event_type, page, metadata, created_at
        FROM analytics_events ORDER BY created_at DESC LIMIT 50
      `),

      // Daily trend in range
      db.execute(sql`
        SELECT
          date_trunc('day', created_at)::date::text AS date,
          COUNT(*)::int                              AS total,
          COUNT(DISTINCT session_id)::int            AS unique_sessions
        FROM analytics_events
        WHERE created_at >= ${start} AND created_at <= ${end}
        GROUP BY 1 ORDER BY 1
      `),

      // Single-query funnel in range
      db.execute(sql`
        SELECT
          COUNT(*) FILTER (WHERE event_type = 'page_view')::int     AS page_views,
          COUNT(*) FILTER (WHERE event_type = 'service_click')::int  AS service_clicks,
          COUNT(*) FILTER (WHERE event_type = 'booking_start')::int  AS booking_starts,
          COUNT(*) FILTER (WHERE event_type = 'booking_submit')::int AS booking_submits,
          COUNT(*) FILTER (WHERE event_type = 'quiz_start')::int     AS quiz_starts,
          COUNT(*) FILTER (WHERE event_type = 'quiz_complete')::int  AS quiz_completions,
          COUNT(*) FILTER (WHERE event_type = 'survey_start')::int   AS survey_starts,
          COUNT(*) FILTER (WHERE event_type = 'survey_complete')::int AS survey_completions
        FROM analytics_events
        WHERE created_at >= ${start} AND created_at <= ${end}
      `),

      // Per-service: clicks + booking submits
      db.execute(sql`
        SELECT
          svc.service,
          svc.clicks,
          COALESCE(bk.submits, 0)::int AS bookings
        FROM (
          SELECT metadata->>'service' AS service, COUNT(*)::int AS clicks
          FROM analytics_events
          WHERE event_type = 'service_click' AND metadata->>'service' IS NOT NULL
            AND created_at >= ${start} AND created_at <= ${end}
          GROUP BY metadata->>'service'
        ) svc
        LEFT JOIN (
          SELECT metadata->>'service' AS service, COUNT(*)::int AS submits
          FROM analytics_events
          WHERE event_type = 'booking_submit' AND metadata->>'service' IS NOT NULL
            AND created_at >= ${start} AND created_at <= ${end}
          GROUP BY metadata->>'service'
        ) bk ON svc.service = bk.service
        ORDER BY svc.clicks DESC
      `),
    ]);

    const f = (funnelRows.rows[0] ?? {}) as Record<string, number>;
    const topSvc = (serviceBreakdownRows.rows[0] ?? {}) as Record<string, unknown>;

    res.json({
      range,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      today:            todayRows.rows[0] ?? { total: 0, unique_sessions: 0 },
      pageViews:        pageViewRows.rows,
      quiz:             quizRows.rows[0] ?? { starts: 0, completions: 0, avg_score: null },
      survey:           surveyRows.rows[0] ?? { starts: 0, completions: 0, avg_pct: null },
      booking:          bookingRows.rows[0] ?? { starts: 0, submits: 0 },
      topServices:      serviceRows.rows,
      topCtas:          ctaRows.rows,
      recentEvents:     recentRows.rows,
      dailyTrend:       dailyTrendRows.rows,
      funnel: {
        pageViews:         f.page_views       ?? 0,
        serviceClicks:     f.service_clicks   ?? 0,
        bookingStarts:     f.booking_starts   ?? 0,
        bookingSubmits:    f.booking_submits  ?? 0,
        quizStarts:        f.quiz_starts      ?? 0,
        quizCompletions:   f.quiz_completions ?? 0,
        surveyStarts:      f.survey_starts    ?? 0,
        surveyCompletions: f.survey_completions ?? 0,
      },
      serviceBreakdown: serviceBreakdownRows.rows,
      insights: {
        topService:          (topSvc.service as string) ?? null,
        topServiceClicks:    (topSvc.clicks as number) ?? 0,
        bookingConversionRate: pct(f.booking_submits ?? 0, f.booking_starts ?? 0),
        quizCompletionRate:    pct(f.quiz_completions ?? 0, f.quiz_starts ?? 0),
        surveyCompletionRate:  pct(f.survey_completions ?? 0, f.survey_starts ?? 0),
      },
    });
  } catch (err) {
    console.error("Analytics summary error:", err);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

export default analyticsRouter;
