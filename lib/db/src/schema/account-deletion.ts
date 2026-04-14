import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const accountDeletionRequestsTable = pgTable("account_deletion_requests", {
  id:               serial("id").primaryKey(),
  userId:           text("user_id").notNull().unique(),
  email:            text("email").notNull(),
  status:           text("status").notNull().default("pending_otp"),
  otpHash:          text("otp_hash"),
  otpExpiry:        timestamp("otp_expiry"),
  otpAttempts:      integer("otp_attempts").notNull().default(0),
  resendCount:      integer("resend_count").notNull().default(0),
  lastResendAt:     timestamp("last_resend_at"),
  gracePeriodEndsAt: timestamp("grace_period_ends_at"),
  requestedAt:      timestamp("requested_at").defaultNow().notNull(),
  cancelledAt:      timestamp("cancelled_at"),
  cancelReason:     text("cancel_reason"),
  completedAt:      timestamp("completed_at"),
  ipAddress:        text("ip_address"),
});

export const deletionAuditLogTable = pgTable("deletion_audit_log", {
  id:        serial("id").primaryKey(),
  userId:    text("user_id").notNull(),
  event:     text("event").notNull(),
  metadata:  text("metadata").default("{}"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AccountDeletionRequest = typeof accountDeletionRequestsTable.$inferSelect;
export type DeletionAuditEntry    = typeof deletionAuditLogTable.$inferSelect;
