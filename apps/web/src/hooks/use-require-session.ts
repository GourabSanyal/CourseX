"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

/**
 * Client-safe auth gate. Avoids next/navigation `redirect()` during render,
 * which stalls Fast Refresh and OAuth return navigations.
 */
export function useRequireSession(options?: {
  role?: "admin" | "learner";
  unauthorizedTo?: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = session?.user?.role as string | undefined;
  const isLearner = role === "learner" || role === "user";

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace(options?.unauthorizedTo ?? "/sign-in");
      return;
    }
    if (options?.role === "admin" && role !== "admin") {
      router.replace("/unauthorized");
      return;
    }
    if (options?.role === "learner" && role === "admin") {
      router.replace("/admin");
    }
  }, [isPending, session, role, router, options?.role, options?.unauthorizedTo]);

  const allowed =
    !isPending &&
    !!session &&
    (options?.role === "admin"
      ? role === "admin"
      : options?.role === "learner"
        ? isLearner
        : true);

  return { session, isPending, allowed, role, isLearner };
}
