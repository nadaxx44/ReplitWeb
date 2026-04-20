import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { lmsCoursesTable } from "./lms-courses";
import { lmsOrgsTable } from "./lms-orgs";

export const lmsQuizAttemptsTable = pgTable("lms_quiz_attempts", {
  id:          serial("id").primaryKey(),
  userId:      text("user_id").notNull(),
  courseId:    integer("course_id").notNull().references(() => lmsCoursesTable.id, { onDelete: "cascade" }),
  orgId:       integer("org_id").references(() => lmsOrgsTable.id, { onDelete: "set null" }),
  score:       integer("score").notNull(),
  passed:      boolean("passed").notNull(),
  attemptedAt: timestamp("attempted_at").defaultNow().notNull(),
});

export type LmsQuizAttempt = typeof lmsQuizAttemptsTable.$inferSelect;
export type InsertLmsQuizAttempt = typeof lmsQuizAttemptsTable.$inferInsert;
