import { pgTable, serial, text, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const hubContentTable = pgTable("hub_content", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull().default(""),
  titleAr: text("title_ar").notNull().default(""),
  descEn: text("desc_en").notNull().default(""),
  descAr: text("desc_ar").notNull().default(""),
  contentType: text("content_type").notNull().default("article"),
  sourceType: text("source_type").notNull().default("internal"),
  url: text("url").notNull().default(""),
  fileName: text("file_name").notNull().default(""),
  img: text("img").notNull().default(""),
  bodyEn: text("body_en").notNull().default(""),
  bodyAr: text("body_ar").notNull().default(""),
  category: text("category").notNull().default("awareness"),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  tagsAr: jsonb("tags_ar").$type<string[]>().notNull().default([]),
  audience: text("audience").notNull().default("general"),
  framework: text("framework").notNull().default(""),
  frameworks: jsonb("frameworks").$type<string[]>().notNull().default([]),
  language: text("language").notNull().default("both"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  readTime: text("read_time").notNull().default(""),
  duration: text("duration").notNull().default(""),
  // ── LMS elevation fields ────────────────────────────────────────────────────
  lmsEnabled:        boolean("lms_enabled").notNull().default(false),
  lmsContentType:    text("lms_content_type").notNull().default("training_course"),
  lmsVideoUrl:       text("lms_video_url").notNull().default(""),
  lmsCompletionMode: text("lms_completion_mode").notNull().default("video_quiz"),
  lmsQuizEnabled:    boolean("lms_quiz_enabled").notNull().default(true),
  lmsCertEnabled:    boolean("lms_cert_enabled").notNull().default(true),
  lmsAssignable:     boolean("lms_assignable").notNull().default(true),
  lmsPassingScore:   integer("lms_passing_score").notNull().default(75),
  lmsMaxAttempts:    integer("lms_max_attempts").notNull().default(3),
  // ── Hub routing ─────────────────────────────────────────────────────────────
  hubType: text("hub_type").notNull().default("knowledge"),
  // ───────────────────────────────────────────────────────────────────────────
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertHubContentSchema = createInsertSchema(hubContentTable).omit({
  id: true, createdAt: true, updatedAt: true,
});
export type InsertHubContent = z.infer<typeof insertHubContentSchema>;
export type DbHubContent = typeof hubContentTable.$inferSelect;
