import { pgTable, serial, varchar, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const contactSubmissions = pgTable("contact_submissions", {
  id:        serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName:  varchar("last_name",  { length: 100 }).notNull(),
  email:     varchar("email",      { length: 255 }).notNull(),
  phone:     varchar("phone",      { length: 50 }),
  type:      varchar("type",       { length: 100 }),
  message:   text("message").notNull(),
  isRead:    boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
