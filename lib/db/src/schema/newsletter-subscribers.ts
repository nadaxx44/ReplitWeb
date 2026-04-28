import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id:               serial("id").primaryKey(),
  email:            varchar("email",            { length: 255 }).notNull().unique(),
  source:           varchar("source",           { length: 50 }).default("footer"),
  status:           varchar("status",           { length: 20 }).notNull().default("active"),
  unsubscribeToken: varchar("unsubscribe_token",{ length: 64 }).unique(),
  subscribedAt:     timestamp("subscribed_at").defaultNow(),
  unsubscribedAt:   timestamp("unsubscribed_at"),
});
