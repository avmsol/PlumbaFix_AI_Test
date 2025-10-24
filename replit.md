# PlumbaFix - AI-Powered Plumbing Repair Assistant

## Overview
PlumbaFix is a mobile-first web application that uses AI to help plumbers and DIY enthusiasts identify plumbing issues from photos and get detailed repair recommendations including required parts, tools, and step-by-step repair instructions.

## Current State
- **Status**: ✅ Fully functional - Ready for deployment
- **Last Updated**: October 24, 2025
- **Deployment URL**: plumbafix.avmsolution.in

## Features

### Core Features (Fully Implemented ✅)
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
   - **Step-by-step repair guide** with 5-8 sequential actionable instructions
   - Analyses linked to user accounts when authenticated

4. **Results Display**
   - Professional diagnosis card with severity badges
   - Color-coded severity levels (low, medium, high, critical)
   - Confidence indicators
   - Organized parts and tools sections
   - **Step-by-Step Repair Guide section** with numbered instructions
   - Mobile-optimized card layouts
   - Proper parsing of JSONB data from PostgreSQL

5. **Analysis History**
   - User-specific history grid with PostgreSQL persistence
   - Thumbnail previews with dates
   - Quick access to previous diagnoses
   - Analysis data persists across server restarts and devices
   - Parts, tools, and **repair steps** stored as structured JSONB data

6. **Interactive Loading Experience** ✨ NEW
   - Animated progress percentage (0-95%) during AI analysis
   - Educational plumbing longevity tips that rotate every 4 seconds
   - 10 curated maintenance tips to extend plumbing component lifespan
   - Engaging user experience to prevent boredom during processing
   - Smooth animations and visual feedback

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
│   │   │   ├── AnalysisResults.tsx    # Display analysis with parts/tools/steps
│   │   │   ├── AnalysisHistory.tsx    # Grid view of past analyses
│   │   │   └── LoadingAnalysis.tsx    # Interactive loading with progress & tips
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

## API Endpoints (Implemented ✅)

### POST /api/analyze
Analyzes a plumbing issue from an uploaded image using OpenAI GPT-5 Vision.

**Authentication**: Required (JWT token)

**Request Body:**
```typescript
{
  imageData: string; // Base64 encoded image
}
```

**Response:**
```typescript
{
  id: string;
  userId: string;
  imageData: string;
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
  repairSteps: string[]; // 5-8 sequential repair instructions
  timestamp: Date;
}
```

### GET /api/analyses
Retrieves all past analyses for the authenticated user.

**Authentication**: Required (JWT token)

**Response:**
```typescript
Array<{
  id: string;
  userId: string;
  imageData: string;
  issueTitle: string;
  description: string;
  severity: string;
  confidence: string;
  parts: Part[]; // JSONB
  tools: Tool[]; // JSONB
  repairSteps: string[]; // JSONB
  timestamp: Date;
}>
```

### GET /api/analyses/:id
Retrieves a single analysis by ID (must be owned by authenticated user).

**Authentication**: Required (JWT token)

### GET /api/auth/user
Gets the current authenticated user's information.

**Authentication**: Required (JWT token)

## Database Schema

### Users Table
```typescript
{
  id: varchar (primary key) // Auth0 user ID
  email: varchar (nullable)
  firstName: varchar (nullable)
  lastName: varchar (nullable)
  profileImageUrl: text (nullable)
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Analyses Table
```typescript
{
  id: varchar (primary key, UUID)
  userId: varchar (foreign key -> users.id)
  imageData: text (base64 image)
  issueTitle: text
  description: text
  severity: text
  confidence: text
  parts: jsonb (Part[])
  tools: jsonb (Tool[])
  repairSteps: jsonb (string[]) // 5-8 repair steps
  timestamp: timestamp
}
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
- Tools list with usage tips
- Step-by-step repair guide with numbered list
- History grid (2 columns mobile, 3 columns tablet)

## User Workflows

### Primary Flow: Analyze New Issue
1. User signs in with Auth0 (Google, GitHub, Apple, or email)
2. User opens app → Camera capture screen
3. User captures photo or uploads existing image
4. User previews image → Clicks "Analyze"
5. AI processes image with OpenAI GPT-5 Vision (loading state shown)
6. Results displayed with diagnosis, parts, tools, and repair steps
7. Analysis saved to PostgreSQL database linked to user account

### Secondary Flow: View History
1. User clicks history icon in header
2. Grid of past analyses shown with thumbnails
3. User taps thumbnail to view full analysis with all details
4. Can return to camera for new analysis

## Environment Variables

### Backend
- `OPENAI_API_KEY`: Required for AI image analysis
- `AUTH0_DOMAIN`: Auth0 tenant domain (e.g., avmsolution.us.auth0.com)
- `AUTH0_AUDIENCE`: Auth0 API identifier
- `DATABASE_URL`: PostgreSQL connection string (Neon)
- `SESSION_SECRET`: Session encryption key

### Frontend (Vite)
- `VITE_AUTH0_DOMAIN`: Auth0 tenant domain
- `VITE_AUTH0_CLIENT_ID`: Auth0 application client ID
- `VITE_AUTH0_AUDIENCE`: Auth0 API identifier

### Development Mode (Optional)
- `DEV_MODE=true`: Backend bypass for Auth0 JWT validation
- `VITE_DEV_MODE=true`: Frontend bypass for Auth0 authentication

**Development Mode Testing**

For easier testing without Auth0 login, enable dev mode in `.env.local`:
```
DEV_MODE=true
VITE_DEV_MODE=true
```

When enabled:
- ✅ Skips Auth0 authentication flow completely
- ✅ Uses mock user: Dev User (dev@plumbafix.local)
- ✅ All API endpoints accessible without JWT tokens
- ✅ Analysis history saved to mock user ID: dev-user-123
- ⚠️ **IMPORTANT**: Only for local development/testing
- ⚠️ Set both to `false` or remove before production deployment

**How to Test Dev Mode:**
1. Set `DEV_MODE=true` and `VITE_DEV_MODE=true` in `.env.local`
2. Restart the application
3. **Clear browser cache** or use **incognito window**
4. Navigate to app → Goes directly to Home (no login required)
5. Upload image → Analyze → See interactive loading screen
6. View results and history (all saved to dev user)

**To Disable Dev Mode:**
1. Set both variables to `false` or remove them from `.env.local`
2. Restart the application
3. Normal Auth0 authentication resumes

## Development Guidelines

### Camera Implementation
- Prefer `facingMode: "environment"` for rear camera
- Handle permission errors gracefully
- Provide upload alternative for desktop/permissions issues
- Use high-quality capture settings (1920x1080 ideal)

### AI Analysis
- Use GPT-5 model (gpt-4o, latest released August 2025)
- Request structured JSON responses with specific format
- Generate 5-8 detailed, actionable repair steps
- Set appropriate token limits (8192 default)
- Handle API errors with user-friendly messages

### Database Operations
- Use Drizzle ORM for all queries
- Store complex data (parts, tools, repairSteps) as JSONB
- Frontend must parse JSONB arrays when displaying
- Always check if data is already an array or needs JSON.parse()

### Mobile Optimization
- Fixed positioning for camera/header
- Smooth scroll for results
- Responsive grid layouts
- Touch-friendly button sizes
- No zoom on inputs (viewport meta)

## Known Issues & Solutions

### Issue: Repair Steps Not Displaying
**Cause**: Frontend not parsing `repairSteps` from API response
**Solution**: Added `repairSteps` to both new analysis mutation and history item handler in `Home.tsx`

### Issue: Database Migration Data Loss
**Cause**: Using `npm run db:push --force` without backing up data
**Prevention**: Always export data before schema changes, or use development database

## Deployment Checklist
- ✅ Auth0 authentication configured
- ✅ OpenAI API key configured
- ✅ PostgreSQL database connected (Neon)
- ✅ All features tested and working
- ✅ Mobile-responsive design
- ✅ Error handling implemented
- ✅ Step-by-step repair guide feature complete
- 🚀 Ready to publish to plumbafix.avmsolution.in
