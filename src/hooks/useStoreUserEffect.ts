"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect, useState, useRef } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export function useStoreUserEffect() {
  const { isSignedIn, isLoaded } = useAuth();
  const { isAuthenticated: isConvexAuthenticated } = useConvexAuth();
  const { user } = useUser();
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [hasAttempted, setHasAttempted] = useState(false);
  const storeUser = useMutation(api.users.store);
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Clear any pending retries on cleanup
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Wait for BOTH Clerk to be signed in AND Convex to have the JWT
    if (!isLoaded || !isSignedIn || !isConvexAuthenticated) {
      return;
    }

    let cancelled = false;

    async function createUser(attempt = 1) {
      if (cancelled) return;
      try {
        const id = await storeUser();
        if (!cancelled) {
          setUserId(id);
          setHasAttempted(true);
        }
      } catch (error) {
        console.warn(`Failed to store user (attempt ${attempt}):`, error);
        // Retry up to 3 times with backoff
        if (attempt < 3 && !cancelled) {
          retryTimeoutRef.current = setTimeout(() => createUser(attempt + 1), attempt * 1000);
        } else {
          if (!cancelled) setHasAttempted(true);
        }
      }
    }

    createUser();

    return () => {
      cancelled = true;
      setUserId(null);
      setHasAttempted(false);
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [isLoaded, isSignedIn, isConvexAuthenticated, storeUser, user?.id]);

  return {
    isLoading: !isLoaded || (isSignedIn && !hasAttempted),
    isAuthenticated: isSignedIn === true,
    userId,
  };
}
