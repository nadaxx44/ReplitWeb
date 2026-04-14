import { pgTable, serial, varchar, jsonb, timestamp, integer, index } from "drizzle-orm/pg-core";

export const contentVersionsTable = pgTable(
  "content_versions",
  {
    id: serial("id").primaryKey(),
    contentType: varchar("content_type", { length: 32 }).notNull(),
    contentId: integer("content_id").notNull(),
    version: integer("version").notNull().default(1),
    data: jsonb("data").$type<Record<string, unknown>>().notNull(),
    createdBy: varchar("created_by", { length: 128 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    submissionId: integer("submission_id"),
  },
  (t) => [
    index("cv_content_idx").on(t.contentType, t.contentId),
    index("cv_created_at_idx").on(t.createdAt),
  ],
);

export type ContentVersion = typeof contentVersionsTable.$inferSelect;
export type NewContentVersion = typeof contentVersionsTable.$inferInsert;
