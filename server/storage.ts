import { type Analysis, type InsertAnalysis, analyses, users, type User, type UpsertUser } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  // User operations - Required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  // Analysis operations
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysis(id: string): Promise<Analysis | undefined>;
  getAllAnalyses(): Promise<Analysis[]>;
  getUserAnalyses(userId: string): Promise<Analysis[]>;
  deleteAnalysis(id: string): Promise<boolean>;
}

export class PostgresStorage implements IStorage {
  // User operations - Required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Analysis operations
  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const id = randomUUID();
    const timestamp = new Date();
    
    await db.insert(analyses).values({
      id,
      userId: insertAnalysis.userId,
      imageData: insertAnalysis.imageData,
      issueTitle: insertAnalysis.issueTitle,
      description: insertAnalysis.description,
      severity: insertAnalysis.severity,
      confidence: insertAnalysis.confidence,
      parts: insertAnalysis.parts as any,
      tools: insertAnalysis.tools as any,
      repairSteps: insertAnalysis.repairSteps as any,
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

  async getUserAnalyses(userId: string): Promise<Analysis[]> {
    return await db.select().from(analyses).where(eq(analyses.userId, userId)).orderBy(desc(analyses.timestamp));
  }

  async deleteAnalysis(id: string): Promise<boolean> {
    const result = await db.delete(analyses).where(eq(analyses.id, id));
    return true;
  }
}

export const storage = new PostgresStorage();
