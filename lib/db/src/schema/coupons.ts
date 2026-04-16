import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const couponsTable = pgTable("coupons", {
  id:                   serial("id").primaryKey(),
  code:                 text("code").notNull().unique(),
  discountType:         text("discount_type").notNull().default("percentage"), // 'percentage' | 'fixed'
  value:                integer("value").notNull(),                             // % or fixed smallest-unit
  isActive:             boolean("is_active").notNull().default(true),
  validFrom:            timestamp("valid_from"),
  validTo:              timestamp("valid_to"),
  maxUses:              integer("max_uses"),                                    // null = unlimited
  maxUsesPerUser:       integer("max_uses_per_user").notNull().default(1),
  applicableCourseIds:  jsonb("applicable_course_ids").$type<number[]>().default([]),    // [] = all
  applicableLmsCourseIds: jsonb("applicable_lms_course_ids").$type<number[]>().default([]), // [] = all
  applicableFrameworks: jsonb("applicable_frameworks").$type<string[]>().default([]),   // [] = all
  minAmount:            integer("min_amount").default(0),
  usedCount:            integer("used_count").notNull().default(0),
  descriptionEn:        text("description_en").default(""),
  descriptionAr:        text("description_ar").default(""),
  createdAt:            timestamp("created_at").defaultNow().notNull(),
  updatedAt:            timestamp("updated_at").defaultNow().notNull(),
});

export type Coupon    = typeof couponsTable.$inferSelect;
export type NewCoupon = typeof couponsTable.$inferInsert;
