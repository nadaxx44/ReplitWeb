import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const lmsCoursesTable = pgTable("lms_courses", {
  id:                 serial("id").primaryKey(),
  titleEn:            text("title_en").notNull().default(""),
  titleAr:            text("title_ar").notNull().default(""),
  descEn:             text("desc_en").notNull().default(""),
  descAr:             text("desc_ar").notNull().default(""),
  thumbnailUrl:       text("thumbnail_url").notNull().default(""),
  videoUrl:           text("video_url").notNull().default(""),
  videoProvider:      text("video_provider").notNull().default("youtube"),
  completionMode:     text("completion_mode").notNull().default("video_quiz"),
  quizEnabled:        boolean("quiz_enabled").notNull().default(true),
  certificateEnabled: boolean("certificate_enabled").notNull().default(true),
  passingScore:       integer("passing_score").notNull().default(75),
  maxAttempts:        integer("max_attempts").notNull().default(3),
  estimatedMinutes:   integer("estimated_minutes").notNull().default(30),
  category:           text("category").notNull().default("awareness"),
  framework:          text("framework").notNull().default(""),
  audience:           text("audience").notNull().default("general"),
  tags:               jsonb("tags").$type<string[]>().notNull().default([]),
  tagsAr:             jsonb("tags_ar").$type<string[]>().notNull().default([]),
  isPublished:        boolean("is_published").notNull().default(false),
  isAssignable:       boolean("is_assignable").notNull().default(true),
  lmsContentType:     text("lms_content_type").notNull().default("training_course"),
  sortOrder:          integer("sort_order").notNull().default(0),
  // ── Pricing ─────────────────────────────────────────────────────────────────
  isPaid:             boolean("is_paid").notNull().default(false),
  price:              integer("price").notNull().default(0),  // in smallest unit (halalat)
  currency:           text("currency").notNull().default("sar"),
  // ── Hub content link (nullable — null means standalone LMS course) ──────────
  hubContentId:       integer("hub_content_id"),
  // ── Post-course survey (optional — shown after completion) ───────────────
  postCourseSurveyId: integer("post_course_survey_id"),
  // ─────────────────────────────────────────────────────────────────────────
  createdAt:          timestamp("created_at").defaultNow().notNull(),
  updatedAt:          timestamp("updated_at").defaultNow().notNull(),
});

export type LmsCourse = typeof lmsCoursesTable.$inferSelect;
export type InsertLmsCourse = typeof lmsCoursesTable.$inferInsert;
