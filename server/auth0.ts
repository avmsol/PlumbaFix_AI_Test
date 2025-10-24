// Auth0 authentication integration
import { auth, requiredScopes } from 'express-oauth2-jwt-bearer';
import type { RequestHandler } from 'express';

if (!process.env.AUTH0_DOMAIN) {
  throw new Error("Environment variable AUTH0_DOMAIN not provided");
}

if (!process.env.AUTH0_AUDIENCE) {
  throw new Error("Environment variable AUTH0_AUDIENCE not provided");
}

// JWT validation middleware
export const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}/`,
  tokenSigningAlg: 'RS256'
});

// Middleware to check if user is authenticated
export const isAuthenticated: RequestHandler = (req, res, next) => {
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
