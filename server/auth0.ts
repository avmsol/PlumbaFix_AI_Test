// Auth0 authentication integration
import { auth, requiredScopes } from 'express-oauth2-jwt-bearer';
import type { RequestHandler } from 'express';

// Development mode bypass - set to true to skip Auth0 validation
const DEV_MODE = process.env.DEV_MODE === 'true';

// Mock auth payload for development
const DEV_AUTH_PAYLOAD = {
  sub: 'dev-user-123',
  email: 'dev@plumbafix.local',
  given_name: 'Dev',
  family_name: 'User',
};

if (!DEV_MODE) {
  if (!process.env.AUTH0_DOMAIN) {
    throw new Error("Environment variable AUTH0_DOMAIN not provided");
  }

  if (!process.env.AUTH0_AUDIENCE) {
    throw new Error("Environment variable AUTH0_AUDIENCE not provided");
  }
}

// JWT validation middleware
export const checkJwt: RequestHandler = DEV_MODE
  ? (req: any, res, next) => {
      // In dev mode, mock the auth object
      req.auth = { payload: DEV_AUTH_PAYLOAD };
      next();
    }
  : auth({
      audience: process.env.AUTH0_AUDIENCE!,
      issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}/`,
      tokenSigningAlg: 'RS256'
    });

// Middleware to check if user is authenticated
export const isAuthenticated: RequestHandler = (req: any, res, next) => {
  // In dev mode, always allow
  if (DEV_MODE) {
    return next();
  }

  // Check if JWT middleware has populated req.auth
  if (!req.auth || !req.auth.payload) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

// Helper to get user ID from JWT token
export function getUserId(req: any): string {
  return req.auth?.payload?.sub || '';
}
