import { pgTable, text, serial, integer, timestamp, unique } from "drizzle-orm/pg-core";
import { postsTable } from "./posts";

export const likesTable = pgTable("likes", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => postsTable.id, { onDelete: "cascade" }),
  sessionId: text("session_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique().on(table.postId, table.sessionId),
]);

export type Like = typeof likesTable.$inferSelect;
