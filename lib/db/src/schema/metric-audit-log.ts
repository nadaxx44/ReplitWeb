import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const metricAuditLogTable = pgTable("metric_audit_log", {
  id: serial("id").primaryKey(),
  metricKey: text("metric_key").notNull(),
  oldValue: integer("old_value").notNull(),
  newValue: integer("new_value").notNull(),
  changedBy: text("changed_by").notNull(),
  note: text("note"),
  changedAt: timestamp("changed_at").defaultNow().notNull(),
});

export type MetricAuditLog = typeof metricAuditLogTable.$inferSelect;
