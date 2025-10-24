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
  role: varchar("role").default("customer"), // customer, plumber, admin
  phoneNumber: varchar("phone_number"),
  address: text("address"),
  city: varchar("city"),
  state: varchar("state"),
  zipCode: varchar("zip_code"),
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

// Plumber profile table
export const plumbers = pgTable("plumbers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  businessName: varchar("business_name"),
  bio: text("bio"),
  yearsExperience: varchar("years_experience"),
  licenseNumber: varchar("license_number"),
  insuranceVerified: varchar("insurance_verified").default("false"),
  hourlyRate: varchar("hourly_rate"),
  emergencyRate: varchar("emergency_rate"),
  serviceRadius: varchar("service_radius").default("25"), // miles
  serviceCity: varchar("service_city"),
  serviceState: varchar("service_state"),
  serviceZipCodes: text("service_zip_codes"), // comma-separated
  specialties: text("specialties"), // comma-separated
  verificationStatus: varchar("verification_status").default("pending"), // pending, approved, rejected
  averageRating: varchar("average_rating").default("0"),
  totalReviews: varchar("total_reviews").default("0"),
  availabilityStatus: varchar("availability_status").default("available"), // available, busy, unavailable
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPlumberSchema = createInsertSchema(plumbers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPlumber = z.infer<typeof insertPlumberSchema>;
export type Plumber = typeof plumbers.$inferSelect;

// Service categories
export const serviceCategories = pgTable("service_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon"),
  isEmergency: varchar("is_emergency").default("false"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type ServiceCategory = typeof serviceCategories.$inferSelect;

// Bookings table
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").references(() => users.id).notNull(),
  plumberId: varchar("plumber_id").references(() => plumbers.id).notNull(),
  analysisId: varchar("analysis_id").references(() => analyses.id), // Optional: link to AI diagnosis
  serviceCategoryId: varchar("service_category_id").references(() => serviceCategories.id),
  status: varchar("status").default("pending"), // pending, accepted, in-progress, completed, cancelled
  scheduledDate: timestamp("scheduled_date"),
  scheduledTime: varchar("scheduled_time"),
  completedAt: timestamp("completed_at"),
  issueDescription: text("issue_description").notNull(),
  serviceAddress: text("service_address").notNull(),
  city: varchar("city"),
  state: varchar("state"),
  zipCode: varchar("zip_code"),
  contactPhone: varchar("contact_phone"),
  estimatedCost: varchar("estimated_cost"),
  finalCost: varchar("final_cost"),
  paymentMethod: varchar("payment_method").default("cash"), // cash, card (for future Stripe integration)
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, failed
  customerNotes: text("customer_notes"),
  plumberNotes: text("plumber_notes"),
  cancellationReason: text("cancellation_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

// Booking status updates (audit trail)
export const bookingStatusUpdates = pgTable("booking_status_updates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id).notNull(),
  oldStatus: varchar("old_status"),
  newStatus: varchar("new_status").notNull(),
  updatedBy: varchar("updated_by").references(() => users.id).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type BookingStatusUpdate = typeof bookingStatusUpdates.$inferSelect;
