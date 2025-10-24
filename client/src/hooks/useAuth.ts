// Auth0 integration - client hook for authentication state
import { useAuth0 } from "@auth0/auth0-react";
import { useQuery } from "@tanstack/react-query";
import { useMockAuth0 } from "@/lib/auth0-provider-with-navigate";

// Development mode bypass - set to true to skip Auth0 login
const DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true';

// Mock user for development testing
const DEV_USER = {
  id: 'dev-user-123',
  email: 'dev@plumbafix.local',
  firstName: 'Dev',
  lastName: 'User',
  profileImageUrl: null,
};

export function useAuth() {
  // In dev mode, use mock Auth0 context
  const mockAuth = DEV_MODE ? useMockAuth0() : null;
  const realAuth = !DEV_MODE ? useAuth0() : null;

  const { 
    isAuthenticated: auth0Authenticated, 
    isLoading: auth0Loading, 
    user: auth0User, 
    getAccessTokenSilently,
    loginWithRedirect,
    logout: auth0Logout
  } = DEV_MODE ? mockAuth! : realAuth!;

  // Dev mode bypass
  if (DEV_MODE) {
    return {
      user: DEV_USER,
      isLoading: false,
      isAuthenticated: true,
      getAccessTokenSilently: async () => 'dev-token',
      loginWithRedirect: async () => {},
      logout: () => {},
    };
  }

  // Only fetch user data from DB if authenticated with Auth0
  // Uses the default queryFn which will automatically include the access token
  const { data: dbUser, isLoading: dbLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: auth0Authenticated,
    retry: false,
  });

  return {
    user: dbUser || auth0User,
    isLoading: auth0Loading || (auth0Authenticated && dbLoading),
    isAuthenticated: auth0Authenticated,
    getAccessTokenSilently,
    loginWithRedirect,
    logout: auth0Logout,
  };
}
