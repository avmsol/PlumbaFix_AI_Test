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
  // Analyze plumbing image endpoint (works for both authenticated and anonymous users)
  app.post("/api/analyze", async (req: any, res) => {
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

      // Get userId if user is authenticated (optional) - check for Auth0 JWT
      const userId = req.auth?.payload?.sub || null;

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

  // Get all analyses (user-specific if authenticated, all if anonymous)
  app.get("/api/analyses", async (req: any, res) => {
    try {
      let analyses;
      // Check if user has valid Auth0 JWT token
      if (req.auth?.payload?.sub) {
        const userId = req.auth.payload.sub;
        analyses = await storage.getUserAnalyses(userId);
      } else {
        analyses = await storage.getAllAnalyses();
      }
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
