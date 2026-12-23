"use client";

import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import type { Course } from "@coursex/contracts";

export function CourseMarquee({ courses }: { courses: Course[] }) {
  // Treat missing `published` as visible (legacy Atlas docs); hide only explicit drafts
  const featured = courses.filter((c) => c.published !== false);
  const loop = [...featured, ...featured];

  if (featured.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No published courses yet.
      </p>
    );
  }

  return (
    <FadeIn>
      <div className="relative overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="animate-marquee flex w-max gap-4">
          {loop.map((course, i) => (
            <Link
              key={`${course._id}-${i}`}
              href={`/courses/${course._id}`}
              className="w-72 shrink-0 overflow-hidden rounded-xl border border-border bg-card transition-transform duration-[var(--duration-fast)] hover:-translate-y-0.5"
            >
              <div className="relative aspect-video bg-muted">
                {course.imageLink ? (
                  <Image
                    src={course.imageLink}
                    alt={course.title}
                    fill
                    className="object-cover"
                    sizes="288px"
                    unoptimized={
                      !course.imageLink.includes("images.unsplash.com") &&
                      !course.imageLink.includes("res.cloudinary.com")
                    }
                  />
                ) : null}
              </div>
              <div className="p-4">
                <p className="truncate text-sm font-medium">{course.title}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  ₹{course.price}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </FadeIn>
  );
}
