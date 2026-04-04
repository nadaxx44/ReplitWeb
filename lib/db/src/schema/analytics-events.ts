import { pgTable, serial, varchar, jsonb, timestamp, index } from "drizzle-orm/pg-core";

export const analyticsEventsTable = pgTable(
  "analytics_events",
  {
    id: serial("id").primaryKey(),
    eventType: varchar("event_type", { length: 64 }).notNull(),
    page: varchar("page", { length: 255 }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    sessionId: varchar("session_id", { length: 128 }),
    userId: varchar("user_id", { length: 128 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("ae_event_type_idx").on(t.eventType),
    index("ae_created_at_idx").on(t.createdAt),
    index("ae_page_idx").on(t.page),
    index("ae_session_idx").on(t.sessionId),
  ],
);

export type AnalyticsEvent = typeof analyticsEventsTable.$inferSelect;
export type NewAnalyticsEvent = typeof analyticsEventsTable.$inferInsert;
