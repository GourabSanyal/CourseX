import { unstable_cache } from "next/cache";
import { Course } from "db";
import { ensureDbConnected } from "@/lib/dbConnect";
import type { Course as CourseDto } from "@coursex/contracts";

async function loadFeaturedCourses(): Promise<CourseDto[]> {
  try {
    await ensureDbConnected();
    const courses = await Course.find({}).lean();
    return courses
      .filter((course) => course.published !== false)
      .map((course) => ({
        _id: String(course._id),
        title: course.title ?? "",
        description: course.description ?? "",
        price: course.price ?? 0,
        imageLink: course.imageLink ?? "",
        published: course.published !== false,
      }));
  } catch (error) {
    console.error("featured courses", error);
    return [];
  }
}

/** Public home-page catalog. Shared across visitors; revalidated every minute. */
export const getFeaturedCourses = unstable_cache(
  loadFeaturedCourses,
  ["featured-courses"],
  { revalidate: 60 },
);
