import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Auth0ProviderWithNavigate } from "@/lib/auth0-provider-with-navigate";
import { useAuth } from "@/hooks/useAuth";
import Home from "@/pages/Home";
import Landing from "@/pages/Landing";
import { Marketplace } from "@/pages/Marketplace";
import { Bookings } from "@/pages/Bookings";
import NotFound from "@/pages/not-found";
import type { User } from "@shared/schema";

// Wrapper for Bookings page that fetches user data
function BookingsWrapper() {
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return <Bookings user={user} />;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes - accessible without auth */}
      <Route path="/marketplace" component={Marketplace} />
      
      {/* Landing or Home based on auth state */}
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          {/* Protected routes - require auth */}
          <Route path="/bookings" component={BookingsWrapper} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <Auth0ProviderWithNavigate>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </Auth0ProviderWithNavigate>
  );
}

export default App;
