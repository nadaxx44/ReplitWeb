import { pgTable, serial, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";

export const cyberStats = pgTable("cyber_stats", {
  id: serial("id").primaryKey(),
  textEn: text("text_en").notNull(),
  textAr: text("text_ar").notNull().default(""),
  value: varchar("value", { length: 80 }).notNull(),
  sourceName: varchar("source_name", { length: 200 }).notNull(),
  sourceUrl: text("source_url").notNull(),
  year: integer("year").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
