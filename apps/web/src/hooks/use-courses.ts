"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys, type Course } from "@coursex/contracts";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { readSessionHint } from "@/lib/session-hint";

function useCacheScope() {
  const { data: session } = authClient.useSession();
  const [hintId, setHintId] = useState<string>();
  useEffect(() => {
    setHintId(readSessionHint()?.userId);
  }, [session?.user?.id]);
  return session?.user?.id ?? hintId ?? "guest";
}

export function useCourses(options?: { enabled?: boolean }) {
  const scope = useCacheScope();
  return useQuery({
    queryKey: queryKeys.courses.list(scope),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await api.getAllCourses();
      return {
        courses: (res.data ?? []) as Course[],
        inCart: (res.inCart ?? []) as Course[],
        message: res.message,
        statusCode: res.statusCode,
      };
    },
  });
}

export function usePurchases(options?: { enabled?: boolean }) {
  const scope = useCacheScope();
  return useQuery({
    queryKey: queryKeys.purchases.forUser(scope),
    enabled: (options?.enabled ?? true) && scope !== "guest",
    staleTime: 60_000,
    queryFn: () => api.getPurchasedCourses(),
  });
}

export function useAdminCourses(options?: { enabled?: boolean }) {
  const scope = useCacheScope();
  return useQuery({
    queryKey: queryKeys.admin.myCoursesFor(scope),
    enabled: (options?.enabled ?? true) && scope !== "guest",
    staleTime: 60_000,
    queryFn: () => api.getAdminCourses(),
  });
}

export function useToggleCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (courseId: string) => api.toggleCart(courseId),
    onSuccess: (data) => {
      toast.success(data.message);
      void qc.invalidateQueries({ queryKey: queryKeys.courses.all });
      void qc.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
    onError: () => toast.error("Could not update cart"),
  });
}
