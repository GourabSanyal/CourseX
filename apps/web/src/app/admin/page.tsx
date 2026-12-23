"use client";

import Link from "next/link";
import { useRequireSession } from "@/hooks/use-require-session";
import { useAdminCourses } from "@/hooks/use-courses";
import { api } from "@coursex/contracts";
import { CourseCard, CourseCardSkeleton } from "@/components/course-card";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion/fade-in";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@coursex/contracts";

export default function AdminDashboardPage() {
  const { session, isPending, allowed } = useRequireSession({ role: "admin" });
  const { data: courses = [], isLoading, refetch } = useAdminCourses({
    enabled: allowed,
  });
  const qc = useQueryClient();

  if (isPending || !allowed) {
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

  async function onDelete(id: string) {
    const res = await api.deleteCourse(id);
    toast.success(res.message);
    void qc.invalidateQueries({ queryKey: queryKeys.admin.myCourses });
    void qc.invalidateQueries({ queryKey: queryKeys.courses.all });
    void refetch();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Admin dashboard
            </h1>
            <p className="mt-2 text-muted-foreground">
              Welcome{session?.user?.name ? `, ${session.user.name}` : ""}.
            </p>
          </div>
          <Button variant="gradient" asChild>
            <Link href="/admin/courses/new">New course</Link>
          </Button>
        </div>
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
          <p className="text-muted-foreground">You have not created any courses yet.</p>
          <Button className="mt-4" asChild>
            <Link href="/admin/courses/new">Create one</Link>
          </Button>
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course._id}
            course={course}
            action={
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" asChild>
                  <Link href={`/admin/courses/${course._id}`}>Edit</Link>
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => void onDelete(course._id)}
                >
                  Delete
                </Button>
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
}
