import { pgTable, text, varchar, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Analysis schema for plumbing repair analysis
export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  imageData: text("image_data").notNull(),
  issueTitle: text("issue_title").notNull(),
  description: text("description").notNull(),
  severity: text("severity").notNull(),
  confidence: text("confidence").notNull(),
  parts: jsonb("parts").notNull().$type<Part[]>(),
  tools: jsonb("tools").notNull().$type<Tool[]>(),
  repairSteps: jsonb("repair_steps").notNull().default(sql`'[]'::jsonb`).$type<string[]>(),
  timestamp: timestamp("timestamp").notNull(),
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
});

export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analyses.$inferSelect;

// Part schema
export const partSchema = z.object({
  name: z.string(),
  quantity: z.number(),
  description: z.string(),
  specifications: z.array(z.string()).optional(),
});

export type Part = z.infer<typeof partSchema>;

// Tool schema
export const toolSchema = z.object({
  name: z.string(),
  usageTip: z.string(),
  icon: z.string().optional(),
});

export type Tool = z.infer<typeof toolSchema>;

// Complete analysis response schema
export const analysisResponseSchema = z.object({
  issueTitle: z.string(),
  description: z.string(),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  confidence: z.enum(['low', 'medium', 'high']),
  parts: z.array(partSchema),
  tools: z.array(toolSchema),
  repairSteps: z.array(z.string()),
});

export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
