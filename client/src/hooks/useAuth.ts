// Replit Auth integration - client hook for authentication state
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    queryFn: async () => {
      try {
        const response = await fetch("/api/auth/user", {
          credentials: "include",
        });
        
        // 401 is expected for anonymous users - treat as "not authenticated"
        if (response.status === 401) {
          return null;
        }
        
        if (!response.ok) {
          throw new Error(`${response.status}: ${await response.text()}`);
        }
        
        return response.json();
      } catch (error) {
        // Network errors or other failures
        throw error;
      }
    },
  });

  return {
    user: user || undefined,
    isLoading,
    isAuthenticated: !!user,
  };
}
