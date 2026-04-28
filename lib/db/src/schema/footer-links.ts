import { pgTable, serial, varchar, text, boolean, integer } from "drizzle-orm/pg-core";

export const footerLinks = pgTable("footer_links", {
  id:         serial("id").primaryKey(),
  section:    varchar("section", { length: 50 }).notNull(),
  titleEn:    varchar("title_en", { length: 200 }).notNull(),
  titleAr:    varchar("title_ar", { length: 200 }).notNull(),
  url:        text("url").notNull(),
  openNewTab: boolean("open_new_tab").default(false).notNull(),
  isVisible:  boolean("is_visible").default(true).notNull(),
  orderIndex: integer("order_index").default(0).notNull(),
});
