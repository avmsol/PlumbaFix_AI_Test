# PlumbaFix - AI-Powered On-Demand Plumbing Service Marketplace

## Overview
PlumbaFix is a mobile-first platform offering AI-powered plumbing diagnostics and a two-sided marketplace. Users can receive AI-driven repair recommendations (including parts, tools, and step-by-step instructions) by uploading photos of plumbing issues. Additionally, the platform enables users to find and book local professional plumbers. Plumbers can register their profiles, manage service requests, and track bookings. The project aims to provide a comprehensive solution for plumbing needs, from DIY diagnostics to professional service booking.

## User Preferences
I prefer iterative development with clear communication on major changes. Please provide detailed explanations for complex solutions but keep general updates concise. I prefer the agent to ask before making significant architectural decisions or major code overhauls.

## System Architecture
The application features a React TypeScript frontend, utilizing Wouter for routing, Tailwind CSS with Shadcn UI for styling, and TanStack Query for state management. The backend is built with Node.js Express, incorporating Zod for input validation and role-based authorization.

**UI/UX Decisions:**
- **Mobile-First Design:** Optimized for mobile use with card-based layouts and touch-friendly elements.
- **Consistent Styling:** Professional blue color scheme, Roboto font, and consistent spacing across the application.
- **Interactive Loading:** Engaging animated progress bar with rotating plumbing tips during AI analysis.

**Technical Implementations:**
- **AI Integration:** OpenAI GPT-5 Vision is used for plumbing issue identification, generating structured responses including issue titles, descriptions, severity, confidence, parts lists, tools lists, and 5-8 step repair guides.
- **Authentication:** Auth0 integrates multi-provider authentication (Google, GitHub, Apple, email/password) with JWT-based validation.
- **Database:** PostgreSQL (Neon) with Drizzle ORM stores all data, including analysis history and marketplace information, utilizing JSONB for structured data like parts, tools, and repair steps.
- **Dual User Roles:** Supports distinct "customer" and "plumber" roles with separate dashboards and permissions.
- **Security Model:** Features public browsing for plumbers, protected booking operations with ownership verification, role-based status permissions, and state machine validation for booking workflows. All server-side inputs are validated using Zod schemas.

**Feature Specifications:**
- **AI Diagnosis:** Camera interface for photo capture, AI analysis, results display with severity and confidence indicators, and analysis history.
- **Marketplace:** Plumber registration with detailed profiles (service area, specialties, rates), public search and discovery, booking system, customer dashboard for tracking bookings, and plumber dashboard for managing requests.

## External Dependencies
- **Authentication**: Auth0
- **AI**: OpenAI GPT-5 Vision API
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **Frontend Icons**: Lucide React, Material Icons