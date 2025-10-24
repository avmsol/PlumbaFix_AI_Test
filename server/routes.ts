import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzePlumbingImage } from "./openai";
import { analysisResponseSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Analyze plumbing image endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { imageData } = req.body;

      if (!imageData || typeof imageData !== "string") {
        return res.status(400).json({ 
          message: "Image data is required" 
        });
      }

      // Validate base64 image format
      if (!imageData.startsWith("data:image/")) {
        return res.status(400).json({ 
          message: "Invalid image format. Expected base64 encoded image." 
        });
      }

      // Analyze the image using OpenAI
      const analysisResult = await analyzePlumbingImage(imageData);

      // Validate the response structure
      const validatedResult = analysisResponseSchema.parse(analysisResult);

      // Store the analysis in memory with parts and tools as JSON strings
      const savedAnalysis = await storage.createAnalysis({
        imageData,
        issueTitle: validatedResult.issueTitle,
        description: validatedResult.description,
        severity: validatedResult.severity,
        confidence: validatedResult.confidence,
        parts: JSON.stringify(validatedResult.parts),
        tools: JSON.stringify(validatedResult.tools),
        timestamp: new Date(),
      });

      // Return the full analysis response
      res.json(validatedResult);
    } catch (error) {
      console.error("Analysis error:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(500).json({ 
          message: "Invalid analysis response format",
          details: error.errors 
        });
      }

      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to analyze image" 
      });
    }
  });

  // Get all analyses
  app.get("/api/analyses", async (_req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      res.json(analyses);
    } catch (error) {
      console.error("Get analyses error:", error);
      res.status(500).json({ 
        message: "Failed to retrieve analyses" 
      });
    }
  });

  // Get single analysis by ID
  app.get("/api/analyses/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const analysis = await storage.getAnalysis(id);

      if (!analysis) {
        return res.status(404).json({ 
          message: "Analysis not found" 
        });
      }

      res.json(analysis);
    } catch (error) {
      console.error("Get analysis error:", error);
      res.status(500).json({ 
        message: "Failed to retrieve analysis" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
