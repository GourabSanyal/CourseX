import { http, HttpResponse } from "msw";
import { demoCourses } from "../fixtures/courses";

/** Default MSW handlers mirroring current CourseX API shapes (characterisation). */
export const handlers = [
  http.get("/api/common/all-courses", ({ request }) => {
    const isMarquee = request.headers.get("x-request-source") === "marquee";
    if (isMarquee) {
      return HttpResponse.json({
        message: "All published courses for marquee",
        data: demoCourses.filter((c) => c.published),
      });
    }
    return HttpResponse.json({
      message: "All courses for user",
      data: demoCourses,
      inCart: [],
    });
  }),
];
