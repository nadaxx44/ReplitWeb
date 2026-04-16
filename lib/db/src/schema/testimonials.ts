import { pgTable, serial, varchar, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const testimonialsTable = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  nameEn: varchar("name_en", { length: 200 }).default(""),
  nameAr: varchar("name_ar", { length: 200 }).default(""),
  roleEn: varchar("role_en", { length: 200 }).default(""),
  roleAr: varchar("role_ar", { length: 200 }).default(""),
  orgEn: varchar("org_en", { length: 200 }).default(""),
  orgAr: varchar("org_ar", { length: 200 }).default(""),
  quoteEn: text("quote_en").default(""),
  quoteAr: text("quote_ar").default(""),
  rating: integer("rating").default(5),
  isVisible: boolean("is_visible").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdBy: varchar("created_by", { length: 200 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Testimonial = typeof testimonialsTable.$inferSelect;
export type InsertTestimonial = typeof testimonialsTable.$inferInsert;
