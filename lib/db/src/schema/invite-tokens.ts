import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { lmsOrgsTable } from "./lms-orgs";

// Invite tokens are separate from org_members — one-time use, expire after 48h,
// bound to email + orgId so they cannot be reused by a different person or org.
export const inviteTokensTable = pgTable("invite_tokens", {
  id:        serial("id").primaryKey(),
  token:     text("token").notNull().unique(),
  email:     text("email").notNull(),
  orgId:     integer("org_id").notNull().references(() => lmsOrgsTable.id, { onDelete: "cascade" }),
  role:      text("role").notNull().default("learner"),  // "manager" | "learner"
  expiresAt: timestamp("expires_at").notNull(),
  used:      boolean("used").notNull().default(false),
  usedAt:    timestamp("used_at"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type InviteToken = typeof inviteTokensTable.$inferSelect;
export type InsertInviteToken = typeof inviteTokensTable.$inferInsert;
