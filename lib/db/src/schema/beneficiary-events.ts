import { pgTable, serial, varchar, timestamp, index } from "drizzle-orm/pg-core";

export const beneficiaryEventsTable = pgTable(
  "beneficiary_events",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 128 }),
    sessionId: varchar("session_id", { length: 128 }),
    eventType: varchar("event_type", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("be_user_id_idx").on(t.userId),
    index("be_session_id_idx").on(t.sessionId),
    index("be_event_type_idx").on(t.eventType),
    index("be_created_at_idx").on(t.createdAt),
  ],
);

export type BeneficiaryEvent = typeof beneficiaryEventsTable.$inferSelect;
export type NewBeneficiaryEvent = typeof beneficiaryEventsTable.$inferInsert;
