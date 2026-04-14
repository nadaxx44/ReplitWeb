import { pgTable, serial, integer, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { coursesTable } from "./courses";

export const courseSessionsTable = pgTable("course_sessions", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => coursesTable.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  time: text("time").notNull(),
  endTime: text("end_time").notNull().default(""),
  mode: text("mode").notNull().default("online"),
  location: text("location").notNull().default(""),
  capacity: integer("capacity").notNull().default(0),
  registeredCount: integer("registered_count").notNull().default(0),
  timezone: text("timezone").notNull().default("Asia/Riyadh"),
  registrationOpen: boolean("registration_open").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCourseSessionSchema = createInsertSchema(courseSessionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCourseSession = z.infer<typeof insertCourseSessionSchema>;
export type CourseSession = typeof courseSessionsTable.$inferSelect;
