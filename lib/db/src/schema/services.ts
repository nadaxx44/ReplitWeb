import { pgTable, serial, varchar, text, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

export interface ServiceScopeItem {
  titleEn: string;
  titleAr: string;
  descEn?: string;
  descAr?: string;
  pointsEn: string[];
  pointsAr: string[];
}

export interface ServiceApproachStep {
  labelEn: string;
  labelAr: string;
  descEn: string;
  descAr: string;
}

export interface ServiceBilingualItem {
  en: string;
  ar: string;
}

export const servicesTable = pgTable("services", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 100 }).unique().notNull(),
  category: varchar("category", { length: 50 }).default("individual").notNull(),
  iconName: varchar("icon_name", { length: 100 }).default("Shield"),

  // Homepage card
  nameEn: varchar("name_en", { length: 200 }).notNull().default(""),
  nameAr: varchar("name_ar", { length: 200 }).notNull().default(""),
  shortDescEn: text("short_desc_en").default(""),
  shortDescAr: text("short_desc_ar").default(""),
  descEn: text("desc_en").default(""),
  descAr: text("desc_ar").default(""),
  pointsEn: jsonb("points_en").$type<string[]>().default([]),
  pointsAr: jsonb("points_ar").$type<string[]>().default([]),

  // Detail page
  heroTitleEn: text("hero_title_en").default(""),
  heroTitleAr: text("hero_title_ar").default(""),
  heroSubtitleEn: text("hero_subtitle_en").default(""),
  heroSubtitleAr: text("hero_subtitle_ar").default(""),
  overviewEn: text("overview_en").default(""),
  overviewAr: text("overview_ar").default(""),

  // Rich JSON sections
  scopeItems: jsonb("scope_items").$type<ServiceScopeItem[]>().default([]),
  approachSteps: jsonb("approach_steps").$type<ServiceApproachStep[]>().default([]),
  deliverables: jsonb("deliverables").$type<ServiceBilingualItem[]>().default([]),
  businessValues: jsonb("business_values").$type<ServiceBilingualItem[]>().default([]),

  // CTA
  ctaTextEn: varchar("cta_text_en", { length: 200 }).default("Book a Consultation"),
  ctaTextAr: varchar("cta_text_ar", { length: 200 }).default("احجز استشارة"),
  ctaLink: varchar("cta_link", { length: 500 }).default("/book-a-session"),

  // Management
  status: varchar("status", { length: 50 }).default("published").notNull(),
  isVisible: boolean("is_visible").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),

  createdBy: varchar("created_by", { length: 200 }),
  lastEditedBy: varchar("last_edited_by", { length: 200 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Service = typeof servicesTable.$inferSelect;
export type InsertService = typeof servicesTable.$inferInsert;
