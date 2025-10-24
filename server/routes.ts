import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzePlumbingImage } from "./openai";
import { analysisResponseSchema } from "@shared/schema";
import { checkJwt, isAuthenticated, getUserId } from "./auth0";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth route - Get current user (protected)
  app.get('/api/auth/user', checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const user = await storage.getUser(userId);
      
      // If user doesn't exist in DB, create from Auth0 token
      if (!user) {
        const claims = req.auth.payload;
        const newUser = await storage.upsertUser({
          id: userId,
          email: claims.email || claims['https://plumbafix.avmsolution.in/email'] || null,
          firstName: claims.given_name || claims['https://plumbafix.avmsolution.in/given_name'] || null,
          lastName: claims.family_name || claims['https://plumbafix.avmsolution.in/family_name'] || null,
          profileImageUrl: claims.picture || claims['https://plumbafix.avmsolution.in/picture'] || null,
        });
        return res.json(newUser);
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // Analyze plumbing image endpoint (protected - requires authentication)
  app.post("/api/analyze", checkJwt, isAuthenticated, async (req: any, res) => {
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

      // Get userId from Auth0 JWT token
      const userId = getUserId(req);

      // Store the analysis in database with parts and tools as structured data
      const savedAnalysis = await storage.createAnalysis({
        userId,
        imageData,
        issueTitle: validatedResult.issueTitle,
        description: validatedResult.description,
        severity: validatedResult.severity,
        confidence: validatedResult.confidence,
        parts: validatedResult.parts,
        tools: validatedResult.tools,
        repairSteps: validatedResult.repairSteps,
        timestamp: new Date(),
      });

      // Return the saved analysis with ID and user info
      res.json(savedAnalysis);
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

  // Get all analyses for authenticated user (protected)
  app.get("/api/analyses", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const analyses = await storage.getUserAnalyses(userId);
      res.json(analyses);
    } catch (error) {
      console.error("Get analyses error:", error);
      res.status(500).json({ 
        message: "Failed to retrieve analyses" 
      });
    }
  });

  // Get single analysis by ID (protected - must be owned by user)
  app.get("/api/analyses/:id", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      const analysis = await storage.getAnalysis(id);

      if (!analysis) {
        return res.status(404).json({ 
          message: "Analysis not found" 
        });
      }

      // Ensure the analysis belongs to the requesting user
      if (analysis.userId !== userId) {
        return res.status(403).json({ 
          message: "Access denied" 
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

  // Delete analysis by ID (protected - must be owned by user)
  app.delete("/api/analyses/:id", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      const analysis = await storage.getAnalysis(id);

      if (!analysis) {
        return res.status(404).json({ 
          message: "Analysis not found" 
        });
      }

      // Ensure the analysis belongs to the requesting user
      if (analysis.userId !== userId) {
        return res.status(403).json({ 
          message: "Access denied" 
        });
      }

      await storage.deleteAnalysis(id);
      res.json({ message: "Analysis deleted successfully" });
    } catch (error) {
      console.error("Delete analysis error:", error);
      res.status(500).json({ 
        message: "Failed to delete analysis" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
