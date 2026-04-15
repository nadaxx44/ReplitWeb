import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const paymentsTable = pgTable("payments", {
  id:                     serial("id").primaryKey(),
  userId:                 text("user_id").notNull(),
  type:                   text("type").notNull(),           // 'lms_course' | 'session'
  referenceId:            integer("reference_id").notNull(), // lmsCourseId or sessionId
  parentCourseId:         integer("parent_course_id"),       // for sessions: the courses.id
  stripeSessionId:        text("stripe_session_id"),
  stripePaymentIntentId:  text("stripe_payment_intent_id"),
  amount:                 integer("amount").notNull().default(0), // in smallest currency unit (halalat for SAR)
  currency:               text("currency").notNull().default("sar"),
  status:                 text("status").notNull().default("pending"), // 'pending'|'completed'|'failed'|'refunded'
  couponCode:             text("coupon_code"),
  discountAmount:         integer("discount_amount").default(0),
  metadata:               jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt:              timestamp("created_at").defaultNow().notNull(),
  updatedAt:              timestamp("updated_at").defaultNow().notNull(),
});

export const paymentAuditLogTable = pgTable("payment_audit_log", {
  id:            serial("id").primaryKey(),
  paymentId:     integer("payment_id"),
  stripeEventId: text("stripe_event_id"),
  event:         text("event").notNull(),
  metadata:      jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt:     timestamp("created_at").defaultNow().notNull(),
});

export type Payment    = typeof paymentsTable.$inferSelect;
export type NewPayment = typeof paymentsTable.$inferInsert;
