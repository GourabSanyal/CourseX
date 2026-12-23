import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CourseMarquee } from "@/components/course-marquee";
import { FadeIn } from "@/components/motion/fade-in";
import { getFeaturedCourses } from "@/lib/featured-courses";

function MarqueeFallback() {
  return (
    <div className="flex gap-4 overflow-hidden py-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-40 w-72 shrink-0 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}

async function FeaturedCourses() {
  const featured = await getFeaturedCourses();
  return <CourseMarquee courses={featured} />;
}

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <FadeIn>
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            CourseX
          </p>
          <h1 className="max-w-3xl text-balance text-5xl font-semibold tracking-tight md:text-7xl">
            Transform Your Future
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg text-muted-foreground md:text-xl">
            Master in-demand skills with expert-led courses.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button variant="gradient" size="lg" asChild>
              <Link href="/courses">Browse catalog</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </div>
        </FadeIn>
      </section>

      <section className="border-y border-border/60 bg-card/30 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-2 text-sm font-medium text-muted-foreground">
            Featured courses
          </h2>
          <Suspense fallback={<MarqueeFallback />}>
            <FeaturedCourses />
          </Suspense>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <FadeIn delay={0.05}>
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
            Learn with focus
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            A premium learning surface for catalog browsing, checkout in demo
            mode, and a clean admin workspace — built as a portfolio product.
          </p>
        </FadeIn>
      </section>
    </div>
  );
}
