import { pgTable, serial, integer, text, timestamp, unique } from "drizzle-orm/pg-core";
import { lmsOrgsTable } from "./lms-orgs";

export const courseEnrollmentsTable = pgTable("course_enrollments", {
  id:         serial("id").primaryKey(),
  courseId:   integer("course_id").notNull(),
  userId:     text("user_id").notNull(),
  assignedBy: text("assigned_by"),
  source:     text("source").notNull().default("assigned"), // 'assigned' | 'paid' | 'booked'
  notes:      text("notes").default(""),
  createdAt:  timestamp("created_at").defaultNow().notNull(),
}, (t) => ({
  uniq: unique("course_enrollments_user_course_uniq").on(t.courseId, t.userId),
}));

// orgId: null for platform-level enrollments; set to org id for org-scoped enrollments.
// Note: existing unique constraint stays (userId, courseId) — one enrollment row per learner
// per course regardless of org.
export const lmsCourseEnrollmentsTable = pgTable("lms_course_enrollments", {
  id:         serial("id").primaryKey(),
  courseId:   integer("course_id").notNull(),
  userId:     text("user_id").notNull(),
  assignedBy: text("assigned_by"),
  source:     text("source").notNull().default("assigned"), // 'assigned' | 'paid'
  notes:      text("notes").default(""),
  orgId:      integer("org_id").references(() => lmsOrgsTable.id, { onDelete: "set null" }),
  createdAt:  timestamp("created_at").defaultNow().notNull(),
}, (t) => ({
  uniq: unique("lms_course_enrollments_user_course_uniq").on(t.courseId, t.userId),
}));

export type CourseEnrollment    = typeof courseEnrollmentsTable.$inferSelect;
export type LmsCourseEnrollment = typeof lmsCourseEnrollmentsTable.$inferSelect;
