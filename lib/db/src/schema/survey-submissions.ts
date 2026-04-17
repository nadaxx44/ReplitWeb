import { pgTable, serial, integer, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { contentSurveysTable } from "./content-surveys";

export const surveySubmissionsTable = pgTable("survey_submissions", {
  id:          serial("id").primaryKey(),
  surveyId:    integer("survey_id").notNull().references(() => contentSurveysTable.id, { onDelete: "cascade" }),
  userId:      text("user_id"),
  ip:          text("ip"),
  answers:     jsonb("answers").notNull().$type<Record<string, string | number | string[]>>(),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

export type SurveySubmission    = typeof surveySubmissionsTable.$inferSelect;
export type NewSurveySubmission = typeof surveySubmissionsTable.$inferInsert;
