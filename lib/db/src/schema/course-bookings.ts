import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { courseSessionsTable } from "./course-sessions";

export const courseBookingsTable = pgTable("course_bookings", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => courseSessionsTable.id),
  courseId: integer("course_id").notNull(),
  userId: text("user_id").notNull().default(""),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  organization: text("organization").notNull().default(""),
  notes: text("notes").notNull().default(""),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCourseBookingSchema = createInsertSchema(courseBookingsTable).omit({ id: true, createdAt: true });
export type InsertCourseBooking = z.infer<typeof insertCourseBookingSchema>;
export type CourseBooking = typeof courseBookingsTable.$inferSelect;
