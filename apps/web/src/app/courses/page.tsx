"use client";

import { useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useCourses, useToggleCart } from "@/hooks/use-courses";
import {
  AddToCartButton,
  CourseCard,
  CourseCardSkeleton,
} from "@/components/course-card";
import { Input } from "@/components/ui/input";
import { FadeIn } from "@/components/motion/fade-in";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CoursesPage() {
  const { data: session } = authClient.useSession();
  const { data, isLoading, isError, refetch } = useCourses();
  const toggle = useToggleCart();
  const [q, setQ] = useState("");
  const role = session?.user?.role as string | undefined;
  const isLearner = role === "learner" || role === "user";

  const courses = useMemo(() => {
    const list = (data?.courses ?? []).filter(
      (c) => c.published !== false || role === "admin",
    );
    if (!q.trim()) return list;
    const needle = q.toLowerCase();
    return list.filter(
      (c) =>
        c.title.toLowerCase().includes(needle) ||
        c.description.toLowerCase().includes(needle),
    );
  }, [data?.courses, q, role]);

  const cartIds = new Set((data?.inCart ?? []).map((c) => c._id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn>
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">Catalog</h1>
        <p className="mt-2 text-muted-foreground">Browse and add courses to your cart.</p>
        <div className="mt-6 max-w-md">
          <Input
            placeholder="Search courses…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search courses"
          />
        </div>
      </FadeIn>

      {isLoading && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-10 rounded-xl border border-border p-8 text-center">
          <p className="text-muted-foreground">Could not load courses.</p>
          <Button className="mt-4" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && courses.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-border p-12 text-center">
          <p className="text-muted-foreground">No courses match your search.</p>
          {!session && (
            <Button className="mt-4" asChild>
              <Link href="/sign-in">Sign in to browse</Link>
            </Button>
          )}
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course._id}
            course={course}
            action={
              isLearner ? (
                <AddToCartButton
                  inCart={cartIds.has(course._id)}
                  loading={toggle.isPending}
                  onClick={() => toggle.mutate(course._id)}
                />
              ) : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
