"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRequireSession } from "@/hooks/use-require-session";
import { api, queryKeys, type Course } from "@coursex/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function EditCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);
  const { isPending, allowed } = useRequireSession({ role: "admin" });
  const router = useRouter();
  const queryClient = useQueryClient();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!allowed) return;
    void api.getAdminCourse(courseId).then(setCourse);
  }, [courseId, allowed]);

  if (isPending || !allowed) {
    return <p className="p-12 text-center text-muted-foreground">Loading…</p>;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    setLoading(true);
    try {
      await api.updateCourse(course);
      toast.success("Course updated");
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.myCourses });
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
      router.push("/admin");
    } catch {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  }

  if (!course) {
    return <p className="p-12 text-center text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Edit course</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={(e) => void onSubmit(e)}>
            <Input
              value={course.title}
              onChange={(e) => setCourse({ ...course, title: e.target.value })}
              aria-label="Title"
              required
            />
            <Input
              value={course.description}
              onChange={(e) =>
                setCourse({ ...course, description: e.target.value })
              }
              aria-label="Description"
              required
            />
            <Input
              type="number"
              value={course.price}
              onChange={(e) =>
                setCourse({ ...course, price: Number(e.target.value) })
              }
              aria-label="Price"
              required
            />
            <Input
              value={course.imageLink}
              onChange={(e) =>
                setCourse({ ...course, imageLink: e.target.value })
              }
              aria-label="Image URL"
              required
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={course.published}
                onChange={(e) =>
                  setCourse({ ...course, published: e.target.checked })
                }
              />
              Published
            </label>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
