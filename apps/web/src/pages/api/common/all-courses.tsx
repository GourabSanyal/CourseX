import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Course, User } from "db";
import { getApiSession } from "@/lib/api-session";

type CourseDoc = {
  _id: string;
  title: string;
  description: string;
  price: number;
  imageLink: string;
  published: boolean;
};

type ResponseData =
  | {
      message: string;
      data: CourseDoc[] | null;
      inCart?: CourseDoc[] | null;
      statusCode?: number;
    }
  | { message: string; statusCode: number };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  try {
    await ensureDbConnected();
    const session = await getApiSession(req);
    const isMarqueeRequest = req.headers["x-request-source"] === "marquee";

    if (isMarqueeRequest || !session?.user) {
      const courses = await Course.find(
        isMarqueeRequest ? {} : { published: true },
      );
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=60, stale-while-revalidate=300",
      );
      return res.json({
        message: isMarqueeRequest
          ? "All published courses for marquee"
          : "Published courses",
        data: courses,
      });
    }

    res.setHeader("Cache-Control", "private, no-store");

    const courses = await Course.find({});
    const email = session.user.email;

    if (session.user.role === "admin") {
      return res.json({ message: "all courses for admin", data: courses });
    }

    const loggedUser = await User.findOne({ email }).populate("cart");
    return res.json({
      message: "All courses for user",
      data: courses,
      inCart: loggedUser?.cart ?? [],
    });
  } catch (error) {
    console.error("error from api -> ", error);
    return res
      .status(500)
      .json({ message: "Error in Server, try again", statusCode: 500 });
  }
}
