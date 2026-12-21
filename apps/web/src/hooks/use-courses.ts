"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys, type Course } from "@coursex/contracts";
import { toast } from "sonner";

export function useMarqueeCourses() {
  return useQuery({
    queryKey: queryKeys.courses.marquee,
    queryFn: () => api.getMarqueeCourses(),
  });
}

export function useCourses(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.courses.all,
    enabled: options?.enabled ?? true,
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
  return useQuery({
    queryKey: queryKeys.purchases.all,
    enabled: options?.enabled ?? true,
    queryFn: () => api.getPurchasedCourses(),
  });
}

export function useAdminCourses(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.admin.myCourses,
    enabled: options?.enabled ?? true,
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
