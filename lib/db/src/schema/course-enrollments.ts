import { pgTable, serial, integer, text, timestamp, unique } from "drizzle-orm/pg-core";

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

export const lmsCourseEnrollmentsTable = pgTable("lms_course_enrollments", {
  id:         serial("id").primaryKey(),
  courseId:   integer("course_id").notNull(),
  userId:     text("user_id").notNull(),
  assignedBy: text("assigned_by"),
  source:     text("source").notNull().default("assigned"), // 'assigned' | 'paid'
  notes:      text("notes").default(""),
  createdAt:  timestamp("created_at").defaultNow().notNull(),
}, (t) => ({
  uniq: unique("lms_course_enrollments_user_course_uniq").on(t.courseId, t.userId),
}));

export type CourseEnrollment    = typeof courseEnrollmentsTable.$inferSelect;
export type LmsCourseEnrollment = typeof lmsCourseEnrollmentsTable.$inferSelect;
