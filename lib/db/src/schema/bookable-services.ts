import { pgTable, serial, text, integer, boolean, timestamp, numeric, unique } from "drizzle-orm/pg-core";
import { servicesTable } from "./services";

export const bookableServicesTable = pgTable("bookable_services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  description: text("description"),
  descriptionAr: text("description_ar"),
  duration: integer("duration").notNull().default(60),
  price: numeric("price", { precision: 10, scale: 2 }).default("0"),
  category: text("category").default("general"),
  enabled: boolean("enabled").notNull().default(true),
  serviceId: integer("service_id").references(() => servicesTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  unique("bookable_services_service_id_unique").on(t.serviceId),
]);

export type BookableService = typeof bookableServicesTable.$inferSelect;
export type InsertBookableService = typeof bookableServicesTable.$inferInsert;
