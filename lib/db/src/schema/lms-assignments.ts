import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { lmsCoursesTable } from "./lms-courses";
import { lmsOrgsTable } from "./lms-orgs";

// assignmentType: "course" for single-course assignments, "path" for learning-path assignments
// orgId: null for platform-level (admin) assignments; set to org id for org-scoped assignments
// assignedAt: the moment the assignment was made (explicit, distinct from record createdAt)
export const lmsAssignmentsTable = pgTable("lms_assignments", {
  id:             serial("id").primaryKey(),
  userId:         text("user_id").notNull(),
  courseId:       integer("course_id").notNull().references(() => lmsCoursesTable.id, { onDelete: "cascade" }),
  assignedBy:     text("assigned_by").notNull(),
  assignmentType: text("assignment_type").notNull().default("course"),  // "course" | "path"
  orgId:          integer("org_id").references(() => lmsOrgsTable.id, { onDelete: "set null" }),
  deadline:       timestamp("deadline"),
  assignedAt:     timestamp("assigned_at").defaultNow().notNull(),
  createdAt:      timestamp("created_at").defaultNow().notNull(),
});

export type LmsAssignment = typeof lmsAssignmentsTable.$inferSelect;
export type InsertLmsAssignment = typeof lmsAssignmentsTable.$inferInsert;
