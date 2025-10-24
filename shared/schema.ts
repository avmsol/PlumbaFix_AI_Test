import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Analysis schema for plumbing repair analysis
export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey(),
  imageData: text("image_data").notNull(),
  issueTitle: text("issue_title").notNull(),
  description: text("description").notNull(),
  severity: text("severity").notNull(),
  confidence: text("confidence").notNull(),
  parts: jsonb("parts").notNull().$type<Part[]>(),
  tools: jsonb("tools").notNull().$type<Tool[]>(),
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
});

export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
