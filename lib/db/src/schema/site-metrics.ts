import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const siteMetricsTable = pgTable("site_metrics", {
  key: text("key").primaryKey(),
  value: integer("value").notNull(),
  labelEn: text("label_en").notNull(),
  labelAr: text("label_ar").notNull(),
  suffix: text("suffix").default("+").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type SiteMetric = typeof siteMetricsTable.$inferSelect;
