"use client";

import { use } from "react";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useCourses, useToggleCart } from "@/hooks/use-courses";
import { AddToCartButton } from "@/components/course-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion/fade-in";

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);
  const { data: session } = authClient.useSession();
  const { data, isLoading } = useCourses();
  const toggle = useToggleCart();

  const course = data?.courses?.find((c) => c._id === courseId);
  const inCart = (data?.inCart ?? []).some((c) => c._id === courseId);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="aspect-video animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Course not found</h1>
        <Button className="mt-6" asChild>
          <Link href="/courses">Back to catalog</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-muted">
          <Image
            src={course.imageLink}
            alt={course.title}
            fill
            className="object-cover"
            sizes="(max-width: 896px) 100vw, 896px"
            priority
          />
        </div>
        <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-5xl">
              {course.title}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">
              {course.description}
            </p>
          </div>
          <Badge variant="outline" className="text-base">
            ₹{course.price}
          </Badge>
        </div>
        <div className="mt-8 max-w-xs">
          {(session?.user?.role === "learner" || session?.user?.role === "user") ? (
            <AddToCartButton
              inCart={inCart}
              loading={toggle.isPending}
              onClick={() => toggle.mutate(course._id)}
            />
          ) : (
            <Button asChild className="w-full">
              <Link href="/sign-in">Sign in to purchase</Link>
            </Button>
          )}
        </div>
      </FadeIn>
    </div>
  );
}
