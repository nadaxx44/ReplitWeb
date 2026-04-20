import { pgTable, serial, text, integer, boolean, timestamp, unique } from "drizzle-orm/pg-core";
import { lmsCoursesTable } from "./lms-courses";
import { lmsOrgsTable } from "./lms-orgs";

// orgId: null for self-enrolled / platform learners; set to org id for org-context progress.
// A learner has one progress record per course regardless of org — the unique constraint
// remains (userId, courseId) so progress is portable if a learner switches context.
export const lmsUserProgressTable = pgTable("lms_user_progress", {
  id:               serial("id").primaryKey(),
  userId:           text("user_id").notNull(),
  courseId:         integer("course_id").notNull().references(() => lmsCoursesTable.id, { onDelete: "cascade" }),
  orgId:            integer("org_id").references(() => lmsOrgsTable.id, { onDelete: "set null" }),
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
