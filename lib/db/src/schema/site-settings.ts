import { pgTable, varchar, text, timestamp } from "drizzle-orm/pg-core";

export const siteSettings = pgTable("site_settings", {
  key:       varchar("key", { length: 100 }).primaryKey(),
  value:     text("value").default("").notNull(),
  labelEn:   varchar("label_en", { length: 200 }).default("").notNull(),
  labelAr:   varchar("label_ar", { length: 200 }).default("").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
