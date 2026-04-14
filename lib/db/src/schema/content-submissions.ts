import { pgTable, serial, varchar, text, jsonb, timestamp, integer, index } from "drizzle-orm/pg-core";

export const contentSubmissionsTable = pgTable(
  "content_submissions",
  {
    id: serial("id").primaryKey(),
    contentType: varchar("content_type", { length: 32 }).notNull(),
    contentId: integer("content_id"),
    action: varchar("action", { length: 16 }).notNull().default("create"),
    status: varchar("status", { length: 16 }).notNull().default("pending"),
    submittedBy: varchar("submitted_by", { length: 128 }).notNull(),
    submittedAt: timestamp("submitted_at").defaultNow().notNull(),
    proposedData: jsonb("proposed_data").$type<Record<string, unknown>>().notNull(),
    previousData: jsonb("previous_data").$type<Record<string, unknown>>(),
    reviewNote: text("review_note"),
    reviewedBy: varchar("reviewed_by", { length: 128 }),
    reviewedAt: timestamp("reviewed_at"),
  },
  (t) => [
    index("cs_status_idx").on(t.status),
    index("cs_content_type_idx").on(t.contentType),
    index("cs_submitted_by_idx").on(t.submittedBy),
    index("cs_submitted_at_idx").on(t.submittedAt),
  ],
);

export type ContentSubmission = typeof contentSubmissionsTable.$inferSelect;
export type NewContentSubmission = typeof contentSubmissionsTable.$inferInsert;
