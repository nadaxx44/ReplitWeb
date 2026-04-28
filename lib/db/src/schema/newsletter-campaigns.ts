import { pgTable, serial, varchar, text, integer, timestamp } from "drizzle-orm/pg-core";

export const newsletterCampaigns = pgTable("newsletter_campaigns", {
  id:            serial("id").primaryKey(),
  subject:       varchar("subject",      { length: 500 }).notNull(),
  preheaderText: varchar("preheader_text",{ length: 200 }),
  contentHtml:   text("content_html").notNull(),
  status:        varchar("status",       { length: 20 }).notNull().default("draft"),
  sentCount:     integer("sent_count").default(0),
  createdAt:     timestamp("created_at").defaultNow(),
  sentAt:        timestamp("sent_at"),
});
