import { Auth0Provider, AppState, useAuth0 } from "@auth0/auth0-react";
import { useLocation } from "wouter";
import { useLayoutEffect } from "react";
import { setAccessTokenGetter, queryClient } from "@/lib/queryClient";

const DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true';

interface Auth0ProviderWithConfigProps {
  children: React.ReactNode;
}

// Inner component that sets up the token getter BEFORE first render
function Auth0TokenSetup({ children }: { children: React.ReactNode }) {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  // Use layoutEffect to run synchronously before child render
  useLayoutEffect(() => {
    // Set the token getter immediately when Auth0 is ready
    setAccessTokenGetter(getAccessTokenSilently);
    
    // If already authenticated, refetch any queries that need the token
    if (isAuthenticated) {
      // Use setTimeout to avoid state updates during render
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["/api/auth/user"] });
        queryClient.refetchQueries({ queryKey: ["/api/analyses"] });
      }, 0);
    }
  }, [getAccessTokenSilently, isAuthenticated]);

  return <>{children}</>;
}

export const Auth0ProviderWithNavigate = ({ children }: Auth0ProviderWithConfigProps) => {
  // In dev mode, skip Auth0 provider entirely
  if (DEV_MODE) {
    return <>{children}</>;
  }

  const [, setLocation] = useLocation();

  const domain = import.meta.env.VITE_AUTH0_DOMAIN;
  const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
  const audience = import.meta.env.VITE_AUTH0_AUDIENCE;

  const onRedirectCallback = (appState?: AppState) => {
    setLocation(appState?.returnTo || window.location.pathname);
  };

  if (!(domain && clientId && audience)) {
    return <div>Auth0 configuration missing</div>;
  }

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: audience,
        scope: "openid profile email"
      }}
      onRedirectCallback={onRedirectCallback}
    >
      <Auth0TokenSetup>
        {children}
      </Auth0TokenSetup>
    </Auth0Provider>
  );
};
