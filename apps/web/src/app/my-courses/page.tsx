"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { usePurchases } from "@/hooks/use-courses";
import { CourseCard, CourseCardSkeleton } from "@/components/course-card";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function MyCoursesPage() {
  const { data: session, status } = useSession();
  const { data: courses = [], isLoading } = usePurchases();

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!session) {
    redirect("/sign-in");
  }

  if (session.user?.role === "admin") {
    redirect("/admin");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn>
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
          My courses
        </h1>
        <p className="mt-2 text-muted-foreground">
          Courses you have purchased.
        </p>
      </FadeIn>

      {isLoading && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && courses.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-border p-12 text-center">
          <p className="text-muted-foreground">No purchases yet.</p>
          <Button className="mt-4" asChild>
            <Link href="/courses">Browse catalog</Link>
          </Button>
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <CourseCard key={c._id} course={c} />
        ))}
      </div>
    </div>
  );
}
