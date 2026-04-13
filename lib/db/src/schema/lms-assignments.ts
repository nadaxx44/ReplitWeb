import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { lmsCoursesTable } from "./lms-courses";

export const lmsAssignmentsTable = pgTable("lms_assignments", {
  id:         serial("id").primaryKey(),
  userId:     text("user_id").notNull(),
  courseId:   integer("course_id").notNull().references(() => lmsCoursesTable.id, { onDelete: "cascade" }),
  assignedBy: text("assigned_by").notNull(),
  deadline:   timestamp("deadline"),
  createdAt:  timestamp("created_at").defaultNow().notNull(),
});

export type LmsAssignment = typeof lmsAssignmentsTable.$inferSelect;
export type InsertLmsAssignment = typeof lmsAssignmentsTable.$inferInsert;
