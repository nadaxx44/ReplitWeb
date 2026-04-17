import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const lmsCourseAccessRevocationsTable = pgTable("lms_course_access_revocations", {
  id:          serial("id").primaryKey(),
  courseId:    integer("course_id").notNull(),
  userId:      text("user_id").notNull(),
  paymentId:   integer("payment_id"),
  revokedBy:   text("revoked_by").notNull(),
  reason:      text("reason"),
  revokedAt:   timestamp("revoked_at").defaultNow().notNull(),
});

export type LmsCourseAccessRevocation = typeof lmsCourseAccessRevocationsTable.$inferSelect;
