import { pgTable, serial, jsonb, text, integer, timestamp } from "drizzle-orm/pg-core";

export const availabilityConfigTable = pgTable("availability_config", {
  id: serial("id").primaryKey(),
  workingDays: jsonb("working_days").notNull().default([1, 2, 3, 4]),
  workingHoursStart: text("working_hours_start").notNull().default("09:00"),
  workingHoursEnd: text("working_hours_end").notNull().default("17:00"),
  sessionDuration: integer("session_duration").notNull().default(60),
  blockedDates: jsonb("blocked_dates").notNull().default([]),
  blockedTimeSlots: jsonb("blocked_time_slots").notNull().default([]),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type AvailabilityConfig = typeof availabilityConfigTable.$inferSelect;
