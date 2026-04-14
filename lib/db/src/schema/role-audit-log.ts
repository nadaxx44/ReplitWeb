import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";

export const roleAuditLogTable = pgTable("role_audit_log", {
  id:              serial("id").primaryKey(),
  targetUserId:    varchar("target_user_id").notNull(),
  targetUserEmail: varchar("target_user_email"),
  changedBy:       varchar("changed_by").notNull(),
  changedByEmail:  varchar("changed_by_email"),
  action:          varchar("action").notNull(),
  oldRole:         varchar("old_role"),
  newRole:         varchar("new_role"),
  changedAt:       timestamp("changed_at").defaultNow().notNull(),
});

export type RoleAuditLog = typeof roleAuditLogTable.$inferSelect;
