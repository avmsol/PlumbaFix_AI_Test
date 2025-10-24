import { type Analysis, type InsertAnalysis, analyses } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { desc } from "drizzle-orm";
import { eq } from "drizzle-orm";

export interface IStorage {
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysis(id: string): Promise<Analysis | undefined>;
  getAllAnalyses(): Promise<Analysis[]>;
}

export class PostgresStorage implements IStorage {
  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const id = randomUUID();
    const timestamp = new Date();
    
    await db.insert(analyses).values({
      id,
      imageData: insertAnalysis.imageData,
      issueTitle: insertAnalysis.issueTitle,
      description: insertAnalysis.description,
      severity: insertAnalysis.severity,
      confidence: insertAnalysis.confidence,
      parts: insertAnalysis.parts as any,
      tools: insertAnalysis.tools as any,
      timestamp,
    });
    
    return {
      id,
      ...insertAnalysis,
      timestamp,
    } as Analysis;
  }

  async getAnalysis(id: string): Promise<Analysis | undefined> {
    const results = await db.select().from(analyses).where(eq(analyses.id, id)).limit(1);
    return results[0];
  }

  async getAllAnalyses(): Promise<Analysis[]> {
    return await db.select().from(analyses).orderBy(desc(analyses.timestamp));
  }
}

export const storage = new PostgresStorage();
