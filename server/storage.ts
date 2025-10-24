import { 
  type Analysis, 
  type InsertAnalysis, 
  analyses, 
  users, 
  type User, 
  type UpsertUser,
  type Plumber,
  type InsertPlumber,
  plumbers,
  type Booking,
  type InsertBooking,
  bookings,
  type ServiceCategory,
  serviceCategories,
  type BookingStatusUpdate,
  bookingStatusUpdates,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { desc, eq, and, or, like, sql } from "drizzle-orm";

export interface IStorage {
  // User operations - Required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserRole(userId: string, role: string): Promise<User>;
  
  // Analysis operations
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysis(id: string): Promise<Analysis | undefined>;
  getAllAnalyses(): Promise<Analysis[]>;
  getUserAnalyses(userId: string): Promise<Analysis[]>;
  
  // Plumber operations
  createPlumber(plumber: InsertPlumber): Promise<Plumber>;
  getPlumberByUserId(userId: string): Promise<Plumber | undefined>;
  getPlumberById(id: string): Promise<Plumber | undefined>;
  updatePlumber(id: string, data: Partial<InsertPlumber>): Promise<Plumber | undefined>;
  searchPlumbers(filters: {
    city?: string;
    state?: string;
    zipCode?: string;
    specialty?: string;
  }): Promise<Plumber[]>;
  getAllPlumbers(): Promise<Plumber[]>;
  
  // Service category operations
  getServiceCategories(): Promise<ServiceCategory[]>;
  seedServiceCategories(): Promise<void>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getCustomerBookings(customerId: string): Promise<Booking[]>;
  getPlumberBookings(plumberId: string): Promise<Booking[]>;
  updateBookingStatus(bookingId: string, status: string, updatedBy: string, notes?: string): Promise<Booking | undefined>;
  updateBooking(id: string, data: Partial<InsertBooking>): Promise<Booking | undefined>;
  getBookingStatusHistory(bookingId: string): Promise<BookingStatusUpdate[]>;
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

  // User role operations
  async updateUserRole(userId: string, role: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Plumber operations
  async createPlumber(plumberData: InsertPlumber): Promise<Plumber> {
    const id = randomUUID();
    const [plumber] = await db
      .insert(plumbers)
      .values({
        id,
        ...plumberData,
        verificationStatus: "approved", // Auto-approve for MVP
        availabilityStatus: "available", // Available by default
      })
      .returning();
    return plumber;
  }

  async getPlumberByUserId(userId: string): Promise<Plumber | undefined> {
    const [plumber] = await db
      .select()
      .from(plumbers)
      .where(eq(plumbers.userId, userId))
      .limit(1);
    return plumber;
  }

  async getPlumberById(id: string): Promise<Plumber | undefined> {
    const [plumber] = await db
      .select()
      .from(plumbers)
      .where(eq(plumbers.id, id))
      .limit(1);
    return plumber;
  }

  async updatePlumber(id: string, data: Partial<InsertPlumber>): Promise<Plumber | undefined> {
    const [plumber] = await db
      .update(plumbers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(plumbers.id, id))
      .returning();
    return plumber;
  }

  async searchPlumbers(filters: {
    city?: string;
    state?: string;
    zipCode?: string;
    specialty?: string;
  }): Promise<Plumber[]> {
    const conditions = [];
    
    if (filters.city) {
      conditions.push(eq(plumbers.serviceCity, filters.city));
    }
    if (filters.state) {
      conditions.push(eq(plumbers.serviceState, filters.state));
    }
    if (filters.zipCode) {
      conditions.push(like(plumbers.serviceZipCodes, `%${filters.zipCode}%`));
    }
    if (filters.specialty) {
      conditions.push(like(plumbers.specialties, `%${filters.specialty}%`));
    }

    // Only return verified plumbers
    conditions.push(eq(plumbers.verificationStatus, "approved"));

    if (conditions.length === 0) {
      return await db.select().from(plumbers).where(eq(plumbers.verificationStatus, "approved"));
    }

    return await db.select().from(plumbers).where(and(...conditions));
  }

  async getAllPlumbers(): Promise<Plumber[]> {
    return await db.select().from(plumbers).where(eq(plumbers.verificationStatus, "approved"));
  }

  // Service category operations
  async getServiceCategories(): Promise<ServiceCategory[]> {
    return await db.select().from(serviceCategories);
  }

  async seedServiceCategories(): Promise<void> {
    const existingCategories = await db.select().from(serviceCategories);
    
    if (existingCategories.length === 0) {
      const categories = [
        {
          id: randomUUID(),
          name: "Emergency Repair",
          description: "Urgent plumbing issues requiring immediate attention",
          icon: "AlertCircle",
          isEmergency: "true",
        },
        {
          id: randomUUID(),
          name: "Leak Repair",
          description: "Fix leaking pipes, faucets, or fixtures",
          icon: "Droplet",
          isEmergency: "false",
        },
        {
          id: randomUUID(),
          name: "Drain Cleaning",
          description: "Unclog drains and clear blockages",
          icon: "Wind",
          isEmergency: "false",
        },
        {
          id: randomUUID(),
          name: "Installation",
          description: "Install new fixtures, appliances, or plumbing systems",
          icon: "Wrench",
          isEmergency: "false",
        },
        {
          id: randomUUID(),
          name: "Inspection",
          description: "Routine plumbing inspection and maintenance",
          icon: "Search",
          isEmergency: "false",
        },
        {
          id: randomUUID(),
          name: "Water Heater Service",
          description: "Repair or replace water heaters",
          icon: "Flame",
          isEmergency: "false",
        },
      ];

      await db.insert(serviceCategories).values(categories);
    }
  }

  // Booking operations
  async createBooking(bookingData: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const [booking] = await db
      .insert(bookings)
      .values({
        id,
        ...bookingData,
      })
      .returning();
    return booking;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, id))
      .limit(1);
    return booking;
  }

  async getCustomerBookings(customerId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.customerId, customerId))
      .orderBy(desc(bookings.createdAt));
  }

  async getPlumberBookings(plumberId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.plumberId, plumberId))
      .orderBy(desc(bookings.createdAt));
  }

  async updateBookingStatus(
    bookingId: string,
    status: string,
    updatedBy: string,
    notes?: string
  ): Promise<Booking | undefined> {
    const booking = await this.getBooking(bookingId);
    if (!booking) return undefined;

    // Create status update record
    await db.insert(bookingStatusUpdates).values({
      id: randomUUID(),
      bookingId,
      oldStatus: booking.status || "pending",
      newStatus: status,
      updatedBy,
      notes,
    });

    // Update booking
    const updateData: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === "completed") {
      updateData.completedAt = new Date();
    }

    const [updatedBooking] = await db
      .update(bookings)
      .set(updateData)
      .where(eq(bookings.id, bookingId))
      .returning();

    return updatedBooking;
  }

  async updateBooking(id: string, data: Partial<InsertBooking>): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  async getBookingStatusHistory(bookingId: string): Promise<BookingStatusUpdate[]> {
    return await db
      .select()
      .from(bookingStatusUpdates)
      .where(eq(bookingStatusUpdates.bookingId, bookingId))
      .orderBy(desc(bookingStatusUpdates.createdAt));
  }
}

export const storage = new PostgresStorage();
