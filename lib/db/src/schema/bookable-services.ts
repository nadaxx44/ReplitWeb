import { pgTable, serial, text, integer, boolean, timestamp, numeric } from "drizzle-orm/pg-core";

export const bookableServicesTable = pgTable("bookable_services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  duration: integer("duration").notNull().default(60),
  price: numeric("price", { precision: 10, scale: 2 }).default("0"),
  category: text("category").default("general"),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type BookableService = typeof bookableServicesTable.$inferSelect;
export type InsertBookableService = typeof bookableServicesTable.$inferInsert;
