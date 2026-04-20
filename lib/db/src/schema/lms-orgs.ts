import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const lmsOrgsTable = pgTable("lms_orgs", {
  id:           serial("id").primaryKey(),
  name:         text("name").notNull(),
  slug:         text("slug").notNull().unique(),
  description:  text("description"),
  contactEmail: text("contact_email"),
  managerId:    text("manager_id"),   // Clerk userId of the assigned manager
  isActive:     boolean("is_active").notNull().default(true),
  createdBy:    text("created_by").notNull(),
  createdAt:    timestamp("created_at").defaultNow().notNull(),
  updatedAt:    timestamp("updated_at").defaultNow().notNull(),
});

export type LmsOrg = typeof lmsOrgsTable.$inferSelect;
export type InsertLmsOrg = typeof lmsOrgsTable.$inferInsert;
