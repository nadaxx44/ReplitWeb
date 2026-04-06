import { pgTable, serial, text, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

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
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  framework: text("framework").default(""),
  description: text("description").default(""),
  questions: jsonb("questions").$type<SurveyQuestion[]>().notNull().default([]),
  isPublished: boolean("is_published").notNull().default(true),
  scoreConfig: jsonb("score_config").$type<MaturityScoreConfig>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertContentSurveySchema = createInsertSchema(contentSurveysTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertContentSurvey = z.infer<typeof insertContentSurveySchema>;
export type DbContentSurvey = typeof contentSurveysTable.$inferSelect;
