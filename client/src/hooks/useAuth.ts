// Auth0 integration - client hook for authentication state
import { useAuth0 } from "@auth0/auth0-react";
import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { 
    isAuthenticated: auth0Authenticated, 
    isLoading: auth0Loading, 
    user: auth0User, 
    getAccessTokenSilently,
    loginWithRedirect,
    logout
  } = useAuth0();

  // Only fetch user data from DB if authenticated with Auth0
  const { data: dbUser, isLoading: dbLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: auth0Authenticated,
    retry: false,
    queryFn: async () => {
      try {
        const token = await getAccessTokenSilently();
        const response = await fetch("/api/auth/user", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (!response.ok) {
          throw new Error("Failed to fetch user");
        }
        
        return response.json();
      } catch (error) {
        console.error("Error fetching user from DB:", error);
        return null;
      }
    },
  });

  return {
    user: dbUser || auth0User,
    isLoading: auth0Loading || (auth0Authenticated && dbLoading),
    isAuthenticated: auth0Authenticated,
    getAccessTokenSilently,
    loginWithRedirect,
    logout,
  };
}
