# PlumbaFix - AI-Powered Plumbing Repair Assistant

## Overview
PlumbaFix is a mobile-first web application that uses AI to help plumbers and DIY enthusiasts identify plumbing issues from photos and get detailed repair recommendations including required parts and tools.

## Current State
- **Status**: Active development with user authentication
- **Last Updated**: October 24, 2025

## Features

### Core Features (Implemented)
1. **User Authentication**
   - Auth0 integration with Google, GitHub, Apple, and email/password login
   - JWT-based authentication with secure token validation
   - User-specific analysis history saved to accounts
   - Landing page with sign-in flow
   - Secure logout functionality

2. **Camera Interface**
   - Mobile-optimized camera capture with environment-facing camera preference
   - File upload alternative for existing photos
   - Image preview with retake/analyze options
   - Tips for capturing optimal photos

3. **AI Analysis**
   - OpenAI GPT-5 Vision integration for plumbing issue identification
   - Structured response with issue title, description, severity, and confidence
   - Detailed parts list with quantities and specifications
   - Tools list with usage tips
   - Step-by-step repair guide with sequential instructions
   - Analyses linked to user accounts when authenticated

4. **Results Display**
   - Professional diagnosis card with severity badges
   - Color-coded severity levels (low, medium, high, critical)
   - Confidence indicators
   - Organized parts and tools sections
   - Step-by-step repair guide with numbered instructions
   - Mobile-optimized card layouts

5. **Analysis History**
   - User-specific history grid with PostgreSQL persistence
   - Thumbnail previews with dates
   - Quick access to previous diagnoses
   - Analysis data persists across server restarts and devices
   - Parts and tools stored as structured JSONB data

## Technical Stack

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **Styling**: Tailwind CSS + Shadcn UI
- **State Management**: TanStack Query
- **Camera**: MediaDevices API
- **Icons**: Lucide React + Material Icons

### Backend
- **Runtime**: Node.js with Express
- **Authentication**: Auth0 with JWT validation (express-oauth2-jwt-bearer)
- **AI**: OpenAI GPT-5 Vision API
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Storage**: Persistent database storage for analysis history
- **Image Processing**: Base64 encoding

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CameraCapture.tsx      # Camera interface and file upload
│   │   │   ├── AnalysisResults.tsx    # Display analysis with parts/tools
│   │   │   ├── AnalysisHistory.tsx    # Grid view of past analyses
│   │   │   └── LoadingAnalysis.tsx    # AI processing loading state
│   │   ├── pages/
│   │   │   └── Home.tsx               # Main app page with navigation
│   │   └── index.css                  # Design tokens and utilities
├── server/
│   ├── routes.ts                      # API endpoints for analysis
│   ├── storage.ts                     # PostgreSQL storage layer
│   ├── db.ts                          # Database connection setup
│   └── openai.ts                      # OpenAI GPT-5 Vision integration
└── shared/
    └── schema.ts                      # TypeScript types and Zod schemas
```

## API Endpoints (To Be Implemented)

### POST /api/analyze
Analyzes a plumbing issue from an uploaded image.

**Request Body:**
```typescript
{
  imageData: string; // Base64 encoded image
}
```

**Response:**
```typescript
{
  issueTitle: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: 'low' | 'medium' | 'high';
  parts: Array<{
    name: string;
    quantity: number;
    description: string;
    specifications?: string[];
  }>;
  tools: Array<{
    name: string;
    usageTip: string;
  }>;
  repairSteps: string[];
}
```

### GET /api/analyses
Retrieves all past analyses.

**Response:**
```typescript
Array<{
  id: string;
  imageData: string;
  issueTitle: string;
  description: string;
  severity: string;
  confidence: string;
  timestamp: Date;
}>
```

## Design System

### Colors
- **Primary**: Blue (#3B9EFF) - Professional plumbing brand color
- **Severity Colors**:
  - Low: Green
  - Medium: Yellow
  - High: Orange
  - Critical: Red

### Typography
- **Font**: Roboto (Material Design)
- **Scale**: Mobile-optimized with clear hierarchy
- **Headings**: Bold for issue titles
- **Body**: Regular weight for descriptions
- **Labels**: Medium weight for part/tool names

### Layout
- **Mobile-First**: Optimized for on-site use
- **Card-Based**: Clear separation of content sections
- **Touch Targets**: Minimum 44x44px for all interactive elements
- **Spacing**: Consistent padding (p-4 to p-6)

### Components
- Full-screen camera interface
- Image preview modal with action buttons
- Severity badges with icons
- Parts cards with quantity indicators
- Tools list with icon placeholders
- History grid (2 columns mobile, 3 columns tablet)

## User Workflows

### Primary Flow: Analyze New Issue
1. User opens app → Camera capture screen
2. User captures photo or uploads existing image
3. User previews image → Clicks "Analyze"
4. AI processes image (loading state shown)
5. Results displayed with parts and tools
6. Analysis saved to history

### Secondary Flow: View History
1. User clicks history icon in header
2. Grid of past analyses shown
3. User taps thumbnail to view full analysis
4. Can return to camera for new analysis

## Environment Variables

### Backend
- `OPENAI_API_KEY`: Required for AI image analysis
- `AUTH0_DOMAIN`: Auth0 tenant domain (e.g., avmsolution.us.auth0.com)
- `AUTH0_AUDIENCE`: Auth0 API identifier
- `DATABASE_URL`: PostgreSQL connection string

### Frontend (Vite)
- `VITE_AUTH0_DOMAIN`: Auth0 tenant domain
- `VITE_AUTH0_CLIENT_ID`: Auth0 application client ID
- `VITE_AUTH0_AUDIENCE`: Auth0 API identifier

## Development Guidelines

### Camera Implementation
- Prefer `facingMode: "environment"` for rear camera
- Handle permission errors gracefully
- Provide upload alternative for desktop/permissions issues
- Use high-quality capture settings (1920x1080 ideal)

### AI Analysis
- Use GPT-5 model (latest, released August 2025)
- Request structured JSON responses
- Set appropriate token limits (8192 default)
- Handle API errors with user-friendly messages

### Mobile Optimization
- Fixed positioning for camera/header
- Smooth scroll for results
- Responsive grid layouts
- Touch-friendly button sizes
- No zoom on inputs (viewport meta)

## Next Steps
1. Implement backend OpenAI integration
2. Create API endpoints for analysis and history
3. Implement in-memory storage for analyses
4. Connect frontend to backend
5. Add error handling and loading states
6. Test end-to-end flows
7. Polish UI interactions and transitions
