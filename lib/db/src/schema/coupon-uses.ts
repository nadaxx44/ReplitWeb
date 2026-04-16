import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { couponsTable } from "./coupons";

export const couponUsesTable = pgTable("coupon_uses", {
  id:        serial("id").primaryKey(),
  couponId:  integer("coupon_id").notNull().references(() => couponsTable.id, { onDelete: "cascade" }),
  userId:    text("user_id").notNull(),
  paymentId: integer("payment_id"),
  usedAt:    timestamp("used_at").defaultNow().notNull(),
});

export type CouponUse    = typeof couponUsesTable.$inferSelect;
export type NewCouponUse = typeof couponUsesTable.$inferInsert;
