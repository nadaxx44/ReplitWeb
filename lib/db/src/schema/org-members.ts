import { pgTable, serial, text, integer, timestamp, unique } from "drizzle-orm/pg-core";
import { lmsOrgsTable } from "./lms-orgs";

// Roles: "manager" = org admin/trainer, "learner" = end learner
// Status: "invited" = email sent, not yet accepted; "active" = accepted + signed in
export const orgMembersTable = pgTable("org_members", {
  id:        serial("id").primaryKey(),
  orgId:     integer("org_id").notNull().references(() => lmsOrgsTable.id, { onDelete: "cascade" }),
  userId:    text("user_id"),            // null until invite accepted & account linked
  email:     text("email").notNull(),
  role:      text("role").notNull().default("learner"),    // "manager" | "learner"
  status:    text("status").notNull().default("invited"),  // "invited" | "active"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => ({
  orgEmailUniq: unique("org_members_org_email_uniq").on(t.orgId, t.email),
}));

export type OrgMember = typeof orgMembersTable.$inferSelect;
export type InsertOrgMember = typeof orgMembersTable.$inferInsert;
