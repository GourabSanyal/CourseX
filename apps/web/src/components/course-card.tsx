"use client";

import Image from "next/image";
import Link from "next/link";
import type { Course } from "@coursex/contracts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function CourseCard({
  course,
  action,
}: {
  course: Course;
  action?: React.ReactNode;
}) {
  return (
    <Card className="group overflow-hidden transition-[transform,opacity] duration-[var(--duration-fast)] hover:-translate-y-0.5">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {course.imageLink ? (
          <Image
            src={course.imageLink}
            alt={course.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized={
              !course.imageLink.includes("images.unsplash.com") &&
              !course.imageLink.includes("res.cloudinary.com")
            }
          />
        ) : null}
      </div>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-balance">
            <Link href={`/courses/${course._id}`} className="hover:underline">
              {course.title}
            </Link>
          </CardTitle>
          <Badge variant="outline">₹{course.price}</Badge>
        </div>
        <CardDescription className="line-clamp-2">{course.description}</CardDescription>
      </CardHeader>
      {action && <CardContent>{action}</CardContent>}
    </Card>
  );
}

export function CourseCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-video animate-pulse bg-muted" />
      <CardHeader>
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-4 w-full animate-pulse rounded bg-muted" />
      </CardHeader>
    </Card>
  );
}

export function AddToCartButton({
  onClick,
  inCart,
  loading,
}: {
  onClick: () => void;
  inCart?: boolean;
  loading?: boolean;
}) {
  return (
    <Button
      className="w-full"
      variant={inCart ? "secondary" : "default"}
      onClick={onClick}
      disabled={loading}
    >
      {inCart ? "Remove from cart" : "Add to cart"}
    </Button>
  );
}
