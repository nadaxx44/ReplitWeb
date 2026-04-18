import { pgTable, serial, text, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export type SurveyStatus = "draft" | "published" | "archived";

export interface SurveyQuestion {
  id: string;
  type: "multiple_choice" | "text" | "rating";
  text: string;
  textAr?: string;
  domain?: string;
  domainAr?: string;
  shortDomain?: string;
  shortDomainAr?: string;
  options?: string[];
  optionsAr?: string[];
  correctAnswer?: string;
  required?: boolean;
  scoreWeight?: number;
}

export interface MaturityDomainRecommendation {
  low: string;
  lowAr: string;
  medium: string;
  mediumAr: string;
  high: string;
  highAr: string;
}

export interface MaturityScoreConfig {
  weights: Record<string, number>;
  recommendations: Record<string, MaturityDomainRecommendation>;
}

export const contentSurveysTable = pgTable("content_surveys", {
  id:               serial("id").primaryKey(),
  title:            text("title").notNull(),
  titleAr:          text("title_ar").default(""),
  framework:        text("framework").default(""),
  description:      text("description").default(""),
  descriptionAr:    text("description_ar").default(""),
  questions:        jsonb("questions").$type<SurveyQuestion[]>().notNull().default([]),
  isPublished:      boolean("is_published").notNull().default(false),
  // Survey lifecycle status: "draft" | "published" | "archived"
  surveyStatus:     text("survey_status").notNull().default("draft"),
  // Visibility: "public" | "hidden" | "private" | "direct-link" | "authenticated"
  // public       → listed publicly + accessible
  // hidden       → NOT listed publicly, accessible via direct link
  // private      → NOT listed, NOT accessible (admin-only)
  // direct-link  → NOT listed, accessible via direct link (default for new surveys)
  // authenticated → NOT listed, accessible only when logged in
  visibility:       text("visibility").notNull().default("direct-link"),
  scoreConfig:      jsonb("score_config").$type<MaturityScoreConfig>(),
  // Sharing & access settings
  requireLogin:     boolean("require_login").notNull().default(false),
  allowAnonymous:   boolean("allow_anonymous").notNull().default(true),
  oneResponsePerUser: boolean("one_response_per_user").notNull().default(false),
  oneResponsePerIp: boolean("one_response_per_ip").notNull().default(false),
  expiryDate:       timestamp("expiry_date"),
  maxResponses:     integer("max_responses"),
  createdAt:        timestamp("created_at").defaultNow().notNull(),
  updatedAt:        timestamp("updated_at").defaultNow().notNull(),
});

export const insertContentSurveySchema = createInsertSchema(contentSurveysTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertContentSurvey = z.infer<typeof insertContentSurveySchema>;
export type DbContentSurvey = typeof contentSurveysTable.$inferSelect;
