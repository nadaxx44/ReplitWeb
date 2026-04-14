import { pgTable, varchar, boolean, timestamp } from "drizzle-orm/pg-core";

export const userRolesTable = pgTable("user_roles", {
  userId:      varchar("user_id").primaryKey(),
  email:       varchar("email").notNull(),
  displayName: varchar("display_name"),
  role:        varchar("role").notNull().default("user"),
  isActive:    boolean("is_active").notNull().default(true),
  assignedBy:  varchar("assigned_by"),
  assignedAt:  timestamp("assigned_at").defaultNow().notNull(),
  updatedAt:   timestamp("updated_at").defaultNow().notNull(),
});

export type UserRole = typeof userRolesTable.$inferSelect;
export type InsertUserRole = typeof userRolesTable.$inferInsert;
