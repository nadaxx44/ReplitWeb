import { pgTable, serial, text, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const homepageVideosTable = pgTable("homepage_videos", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull().default(""),
  titleAr: text("title_ar").notNull().default(""),
  descEn: text("desc_en").notNull().default(""),
  descAr: text("desc_ar").notNull().default(""),
  img: text("img").notNull().default(""),
  sourceType: text("source_type").notNull().default("youtube"),
  videoUrl: text("video_url").notNull().default(""),
  duration: text("duration").notNull().default(""),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  tagsAr: jsonb("tags_ar").$type<string[]>().notNull().default([]),
  language: text("language").notNull().default("both"),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertHomepageVideoSchema = createInsertSchema(homepageVideosTable).omit({
  id: true, createdAt: true, updatedAt: true,
});
export type InsertHomepageVideo = z.infer<typeof insertHomepageVideoSchema>;
export type DbHomepageVideo = typeof homepageVideosTable.$inferSelect;
