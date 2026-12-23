"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRequireSession } from "@/hooks/use-require-session";
import { api, queryKeys } from "@coursex/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function NewCoursePage() {
  const { isPending, allowed } = useRequireSession({ role: "admin" });
  const router = useRouter();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("499");
  const [imageLink, setImageLink] = useState(
    "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800",
  );
  const [published, setPublished] = useState(true);
  const [loading, setLoading] = useState(false);

  if (isPending || !allowed) {
    return <p className="p-12 text-center text-muted-foreground">Loading…</p>;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.createCourse({
        title,
        description,
        price: Number(price),
        imageLink,
        published,
      });
      toast.success(res.message);
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.myCourses });
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
      router.push("/admin");
    } catch {
      toast.error("Failed to create course");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>New course</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={(e) => void onSubmit(e)}>
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              aria-label="Title"
            />
            <Input
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              aria-label="Description"
            />
            <Input
              type="number"
              placeholder="Price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              aria-label="Price"
            />
            <Input
              placeholder="Image URL"
              value={imageLink}
              onChange={(e) => setImageLink(e.target.value)}
              required
              aria-label="Image URL"
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Published
            </label>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Saving…" : "Create course"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
