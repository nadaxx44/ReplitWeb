import { pgTable, serial, text, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  framework: text("framework").notNull(),
  category: text("category").notNull(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  fullNameEn: text("full_name_en").notNull().default(""),
  fullNameAr: text("full_name_ar").notNull().default(""),
  shortDescEn: text("short_desc_en").notNull().default(""),
  shortDescAr: text("short_desc_ar").notNull().default(""),
  descEn: text("desc_en").notNull().default(""),
  descAr: text("desc_ar").notNull().default(""),
  learnEn: jsonb("learn_en").$type<string[]>().notNull().default([]),
  learnAr: jsonb("learn_ar").$type<string[]>().notNull().default([]),
  duration: text("duration").notNull().default(""),
  level: text("level").notNull().default("Intermediate"),
  modules: jsonb("modules").$type<{ titleEn: string; titleAr: string; descEn: string; descAr: string }[]>().notNull().default([]),
  isPopular: boolean("is_popular").notNull().default(false),
  isRecommended: boolean("is_recommended").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  isPaid: boolean("is_paid").notNull().default(false),
  price: integer("price").notNull().default(0),
  currency: text("currency").notNull().default("sar"),
  // Governance fields
  status: text("status").notNull().default("draft"),        // draft | in_review | approved | published | archived
  createdBy: text("created_by"),                             // Clerk userId of creator
  lastEditedBy: text("last_edited_by"),                      // Clerk userId of last editor
  rejectionNote: text("rejection_note"),                     // note from reviewer when rejecting
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCourseSchema = createInsertSchema(coursesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type DbCourse = typeof coursesTable.$inferSelect;
