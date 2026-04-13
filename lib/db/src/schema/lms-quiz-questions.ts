import { pgTable, serial, integer, text, jsonb } from "drizzle-orm/pg-core";
import { lmsCoursesTable } from "./lms-courses";

export const lmsQuizQuestionsTable = pgTable("lms_quiz_questions", {
  id:           serial("id").primaryKey(),
  courseId:     integer("course_id").notNull().references(() => lmsCoursesTable.id, { onDelete: "cascade" }),
  questionEn:   text("question_en").notNull().default(""),
  questionAr:   text("question_ar").notNull().default(""),
  options:      jsonb("options").$type<{ en: string; ar: string }[]>().notNull().default([]),
  correctIndex: integer("correct_index").notNull().default(0),
  sortOrder:    integer("sort_order").notNull().default(0),
});

export type LmsQuizQuestion = typeof lmsQuizQuestionsTable.$inferSelect;
export type InsertLmsQuizQuestion = typeof lmsQuizQuestionsTable.$inferInsert;
