import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { db } from "@workspace/db";
import { analyticsEventsTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { sql } from "drizzle-orm";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "service_click",
  "quiz_start",
  "quiz_complete",
  "survey_start",
  "survey_complete",
  "cta_click",
  "booking_start",
  "booking_submit",
  "content_view",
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
    await db.insert(analyticsEventsTable).values({
      eventType,
      page: typeof page === "string" ? page.slice(0, 255) : null,
      metadata: metadata && typeof metadata === "object" ? metadata as Record<string, unknown> : null,
      sessionId: typeof sessionId === "string" ? sessionId.slice(0, 128) : null,
      userId: typeof userId === "string" ? userId.slice(0, 128) : null,
    });
    res.status(201).json({ ok: true });
  } catch {
    res.status(500).json({ error: "Failed to record event" });
  }
});

analyticsRouter.get("/summary", requireAdmin, async (_req, res) => {
  try {
    const [todayRows, pageViewRows, quizRows, surveyRows, bookingRows, serviceRows, ctaRows, recentRows] =
      await Promise.all([
        db.execute(sql`
          SELECT
            COUNT(*)::int                      AS total,
            COUNT(DISTINCT session_id)::int    AS unique_sessions
          FROM analytics_events
          WHERE created_at >= CURRENT_DATE
        `),
        db.execute(sql`
          SELECT
            page,
            COUNT(*)::int                      AS total,
            COUNT(DISTINCT session_id)::int    AS unique_sessions
          FROM analytics_events
          WHERE event_type = 'page_view'
            AND created_at > NOW() - INTERVAL '30 days'
          GROUP BY page
          ORDER BY total DESC
          LIMIT 20
        `),
        db.execute(sql`
          SELECT
            COUNT(*) FILTER (WHERE event_type = 'quiz_start')::int       AS starts,
            COUNT(*) FILTER (WHERE event_type = 'quiz_complete')::int    AS completions,
            ROUND(AVG(
              CASE WHEN event_type = 'quiz_complete'
                THEN (metadata->>'percentage')::numeric END
            ))::int                                                       AS avg_score
          FROM analytics_events
          WHERE event_type IN ('quiz_start', 'quiz_complete')
        `),
        db.execute(sql`
          SELECT
            COUNT(*) FILTER (WHERE event_type = 'survey_start')::int     AS starts,
            COUNT(*) FILTER (WHERE event_type = 'survey_complete')::int  AS completions,
            ROUND(AVG(
              CASE WHEN event_type = 'survey_complete'
                THEN (metadata->>'score')::numeric END
            ) * 25)::int                                                  AS avg_pct
          FROM analytics_events
          WHERE event_type IN ('survey_start', 'survey_complete')
        `),
        db.execute(sql`
          SELECT
            COUNT(*) FILTER (WHERE event_type = 'booking_start')::int    AS starts,
            COUNT(*) FILTER (WHERE event_type = 'booking_submit')::int   AS submits
          FROM analytics_events
          WHERE event_type IN ('booking_start', 'booking_submit')
        `),
        db.execute(sql`
          SELECT
            metadata->>'service'     AS service,
            COUNT(*)::int            AS clicks
          FROM analytics_events
          WHERE event_type = 'service_click'
            AND metadata->>'service' IS NOT NULL
          GROUP BY metadata->>'service'
          ORDER BY clicks DESC
          LIMIT 10
        `),
        db.execute(sql`
          SELECT
            metadata->>'label'       AS label,
            COUNT(*)::int            AS clicks
          FROM analytics_events
          WHERE event_type = 'cta_click'
            AND metadata->>'label' IS NOT NULL
          GROUP BY metadata->>'label'
          ORDER BY clicks DESC
          LIMIT 10
        `),
        db.execute(sql`
          SELECT id, event_type, page, metadata, created_at
          FROM analytics_events
          ORDER BY created_at DESC
          LIMIT 50
        `),
      ]);

    res.json({
      today:        todayRows.rows[0]  ?? { total: 0, unique_sessions: 0 },
      pageViews:    pageViewRows.rows,
      quiz:         quizRows.rows[0]   ?? { starts: 0, completions: 0, avg_score: null },
      survey:       surveyRows.rows[0] ?? { starts: 0, completions: 0, avg_pct: null },
      booking:      bookingRows.rows[0] ?? { starts: 0, submits: 0 },
      topServices:  serviceRows.rows,
      topCtas:      ctaRows.rows,
      recentEvents: recentRows.rows,
    });
  } catch (err) {
    console.error("Analytics summary error:", err);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

export default analyticsRouter;
