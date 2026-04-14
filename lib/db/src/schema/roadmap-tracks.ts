import { pgTable, serial, varchar, text, jsonb, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const roadmapTracks = pgTable("roadmap_tracks", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  sectionKey: varchar("section_key", { length: 50 }).notNull().default("core"),
  iconName: varchar("icon_name", { length: 100 }).notNull().default("Shield"),
  colorClass: varchar("color_class", { length: 200 }).notNull().default("text-blue-700"),
  bgClass: varchar("bg_class", { length: 200 }).notNull().default("bg-blue-50/60"),
  borderClass: varchar("border_class", { length: 200 }).notNull().default("border-blue-200"),
  labelEn: text("label_en").notNull().default(""),
  labelAr: text("label_ar").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  learnEn: jsonb("learn_en").$type<string[]>().notNull().default([]),
  learnAr: jsonb("learn_ar").$type<string[]>().notNull().default([]),
  tools: jsonb("tools").$type<string[]>().notNull().default([]),
  certs: jsonb("certs").$type<{ level: string; items: string[] }[]>().notNull().default([]),
  rolesEn: jsonb("roles_en").$type<string[]>().notNull().default([]),
  rolesAr: jsonb("roles_ar").$type<string[]>().notNull().default([]),
  projectsEn: jsonb("projects_en").$type<string[]>().notNull().default([]),
  projectsAr: jsonb("projects_ar").$type<string[]>().notNull().default([]),
  noteEn: text("note_en"),
  noteAr: text("note_ar"),
  isEnabled: boolean("is_enabled").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type RoadmapTrack = typeof roadmapTracks.$inferSelect;
export type InsertRoadmapTrack = typeof roadmapTracks.$inferInsert;
