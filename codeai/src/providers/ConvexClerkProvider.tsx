"use client";

import React from "react";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";

function ConvexClerkProvider({ children }: { children: React.ReactNode }) {
  // Read the Convex URL at render-time and only instantiate the client in the browser.
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

  const convexClient = React.useMemo(() => {
    // Ensure we only create the client in the browser and only when a URL is provided.
    if (!convexUrl) return null;
    if (typeof window === "undefined") return null;
    try {
      return new ConvexReactClient(convexUrl);
    } catch (e) {
      // If construction fails for any reason, avoid throwing during SSR/initial render.
      // Console log for developer visibility.
      // eslint-disable-next-line no-console
      console.error("Failed to create ConvexReactClient:", e);
      return null;
    }
  }, [convexUrl]);

  return (
    <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? ""}>
      {convexClient ? (
        <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
          {children}
        </ConvexProviderWithClerk>
      ) : (
        // If Convex isn't configured (e.g. running without .env), render children without Convex.
        // This avoids crashing the whole app during SSR / dev when NEXT_PUBLIC_CONVEX_URL is missing.
        <>{children}</>
      )}
    </ClerkProvider>
  );
}

export default ConvexClerkProvider;