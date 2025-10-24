import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzePlumbingImage } from "./openai";
import { analysisResponseSchema, insertPlumberSchema, insertBookingSchema } from "@shared/schema";
import { checkJwt, isAuthenticated, getUserId } from "./auth0";
import { z } from "zod";

// Validation schemas
const updateRoleSchema = z.object({
  role: z.enum(["customer", "plumber"]),
});

const bookingStatusSchema = z.object({
  status: z.enum(["pending", "accepted", "in-progress", "completed", "cancelled"]),
  notes: z.string().optional(),
});

const searchPlumbersSchema = z.object({
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  specialty: z.string().optional(),
});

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

  // ========== MARKETPLACE ROUTES ==========

  // Update user role (customer or plumber)
  app.patch("/api/user/role", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      
      // Validate input
      const parsed = updateRoleSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid role. Must be 'customer' or 'plumber'",
          errors: parsed.error.errors 
        });
      }

      const { role } = parsed.data;
      const updatedUser = await storage.updateUserRole(userId, role);
      res.json(updatedUser);
    } catch (error) {
      console.error("Update role error:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // ========== PLUMBER ROUTES ==========

  // Register as a plumber
  app.post("/api/plumbers/register", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      
      // Check if user is already a plumber
      const existing = await storage.getPlumberByUserId(userId);
      if (existing) {
        return res.status(400).json({ message: "User is already registered as a plumber" });
      }

      // Validate input
      const parsed = insertPlumberSchema.safeParse({ ...req.body, userId });
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid plumber profile data",
          errors: parsed.error.errors 
        });
      }

      // Update user role to plumber
      await storage.updateUserRole(userId, "plumber");

      // Create plumber profile
      const plumber = await storage.createPlumber(parsed.data);

      res.json(plumber);
    } catch (error) {
      console.error("Plumber registration error:", error);
      res.status(500).json({ message: "Failed to register as plumber" });
    }
  });

  // Get current user's plumber profile
  app.get("/api/plumbers/me", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const plumber = await storage.getPlumberByUserId(userId);

      if (!plumber) {
        return res.status(404).json({ message: "Plumber profile not found" });
      }

      res.json(plumber);
    } catch (error) {
      console.error("Get plumber profile error:", error);
      res.status(500).json({ message: "Failed to retrieve plumber profile" });
    }
  });

  // Update plumber profile
  app.patch("/api/plumbers/me", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const plumber = await storage.getPlumberByUserId(userId);

      if (!plumber) {
        return res.status(404).json({ message: "Plumber profile not found" });
      }

      const updated = await storage.updatePlumber(plumber.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update plumber error:", error);
      res.status(500).json({ message: "Failed to update plumber profile" });
    }
  });

  // Search plumbers (PUBLIC - no auth required for browsing)
  app.get("/api/plumbers/search", async (req: any, res) => {
    try {
      // Validate query parameters
      const parsed = searchPlumbersSchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid search parameters",
          errors: parsed.error.errors 
        });
      }
      
      const plumbers = await storage.searchPlumbers(parsed.data);
      res.json(plumbers);
    } catch (error) {
      console.error("Search plumbers error:", error);
      res.status(500).json({ message: "Failed to search plumbers" });
    }
  });

  // Get all plumbers (PUBLIC - no auth required for browsing)
  app.get("/api/plumbers", async (_req, res) => {
    try {
      const plumbers = await storage.getAllPlumbers();
      res.json(plumbers);
    } catch (error) {
      console.error("Get plumbers error:", error);
      res.status(500).json({ message: "Failed to retrieve plumbers" });
    }
  });

  // Get plumber by ID (PUBLIC - no auth required)
  app.get("/api/plumbers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const plumber = await storage.getPlumberById(id);

      if (!plumber) {
        return res.status(404).json({ message: "Plumber not found" });
      }

      res.json(plumber);
    } catch (error) {
      console.error("Get plumber error:", error);
      res.status(500).json({ message: "Failed to retrieve plumber" });
    }
  });

  // ========== SERVICE CATEGORY ROUTES ==========

  // Get all service categories (PUBLIC - no auth required)
  app.get("/api/service-categories", async (_req, res) => {
    try {
      const categories = await storage.getServiceCategories();
      res.json(categories);
    } catch (error) {
      console.error("Get service categories error:", error);
      res.status(500).json({ message: "Failed to retrieve service categories" });
    }
  });

  // ========== BOOKING ROUTES ==========

  // Create a booking
  app.post("/api/bookings", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const customerId = getUserId(req);
      
      // Validate input
      const parsed = insertBookingSchema.safeParse({ ...req.body, customerId });
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid booking data",
          errors: parsed.error.errors 
        });
      }

      const booking = await storage.createBooking(parsed.data);
      res.json(booking);
    } catch (error) {
      console.error("Create booking error:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  // Get user's bookings (customer or plumber)
  app.get("/api/bookings", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let bookings;
      if (user.role === "plumber") {
        const plumber = await storage.getPlumberByUserId(userId);
        if (!plumber) {
          return res.status(404).json({ message: "Plumber profile not found" });
        }
        bookings = await storage.getPlumberBookings(plumber.id);
      } else {
        bookings = await storage.getCustomerBookings(userId);
      }

      res.json(bookings);
    } catch (error) {
      console.error("Get bookings error:", error);
      res.status(500).json({ message: "Failed to retrieve bookings" });
    }
  });

  // Get single booking by ID
  app.get("/api/bookings/:id", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      const booking = await storage.getBooking(id);

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check if user is the customer or the plumber
      const plumber = await storage.getPlumberByUserId(userId);
      const isCustomer = booking.customerId === userId;
      const isPlumber = plumber && booking.plumberId === plumber.id;

      if (!isCustomer && !isPlumber) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(booking);
    } catch (error) {
      console.error("Get booking error:", error);
      res.status(500).json({ message: "Failed to retrieve booking" });
    }
  });

  // Update booking status
  app.patch("/api/bookings/:id/status", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);

      // Validate input
      const parsed = bookingStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid status data",
          errors: parsed.error.errors 
        });
      }

      const { status, notes } = parsed.data;

      // Get booking to verify ownership/access
      const booking = await storage.getBooking(id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check authorization - must be customer or assigned plumber
      const plumber = await storage.getPlumberByUserId(userId);
      const isCustomer = booking.customerId === userId;
      const isPlumber = plumber && booking.plumberId === plumber.id;

      if (!isCustomer && !isPlumber) {
        return res.status(403).json({ message: "Access denied. You don't have permission to update this booking." });
      }

      // Validate status transitions based on role
      const currentStatus = booking.status || "pending";
      
      // Role-based status permissions
      const plumberAllowedStatuses = ["accepted", "in-progress", "completed", "cancelled"];
      const customerAllowedStatuses = ["cancelled"]; // Customers can only cancel

      // Check role-based permissions
      if (isPlumber && !plumberAllowedStatuses.includes(status)) {
        return res.status(403).json({ message: "Plumbers cannot set this status" });
      }

      if (isCustomer && !customerAllowedStatuses.includes(status)) {
        return res.status(403).json({ 
          message: "Customers can only cancel bookings. Other status changes must be made by the plumber." 
        });
      }

      // Validate state machine transitions
      const validTransitions: Record<string, string[]> = {
        pending: ["accepted", "cancelled"],
        accepted: ["in-progress", "cancelled"],
        "in-progress": ["completed", "cancelled"],
        completed: [], // Cannot change from completed
        cancelled: [], // Cannot change from cancelled
      };

      if (!validTransitions[currentStatus]?.includes(status)) {
        return res.status(400).json({ 
          message: `Invalid status transition from ${currentStatus} to ${status}` 
        });
      }

      const updated = await storage.updateBookingStatus(id, status, userId, notes);
      res.json(updated);
    } catch (error) {
      console.error("Update booking status error:", error);
      res.status(500).json({ message: "Failed to update booking status" });
    }
  });

  // Get booking status history
  app.get("/api/bookings/:id/history", checkJwt, isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);

      // Get booking to verify ownership/access
      const booking = await storage.getBooking(id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check authorization - must be customer or assigned plumber
      const plumber = await storage.getPlumberByUserId(userId);
      const isCustomer = booking.customerId === userId;
      const isPlumber = plumber && booking.plumberId === plumber.id;

      if (!isCustomer && !isPlumber) {
        return res.status(403).json({ message: "Access denied. You don't have permission to view this booking history." });
      }

      const history = await storage.getBookingStatusHistory(id);
      res.json(history);
    } catch (error) {
      console.error("Get booking history error:", error);
      res.status(500).json({ message: "Failed to retrieve booking history" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
