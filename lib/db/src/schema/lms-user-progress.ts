import { pgTable, serial, text, integer, boolean, timestamp, unique } from "drizzle-orm/pg-core";
import { lmsCoursesTable } from "./lms-courses";

export const lmsUserProgressTable = pgTable("lms_user_progress", {
  id:               serial("id").primaryKey(),
  userId:           text("user_id").notNull(),
  courseId:         integer("course_id").notNull().references(() => lmsCoursesTable.id, { onDelete: "cascade" }),
  videoProgress:    integer("video_progress").notNull().default(0),
  quizAttempts:     integer("quiz_attempts").notNull().default(0),
  lastScore:        integer("last_score"),
  passed:           boolean("passed").notNull().default(false),
  startedAt:        timestamp("started_at").defaultNow().notNull(),
  completedAt:      timestamp("completed_at"),
  certificateToken: text("certificate_token"),
}, (table) => ({
  userCourseUniq: unique("lms_user_progress_user_course_uniq").on(table.userId, table.courseId),
}));

export type LmsUserProgress = typeof lmsUserProgressTable.$inferSelect;
export type InsertLmsUserProgress = typeof lmsUserProgressTable.$inferInsert;
