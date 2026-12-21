import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Course, User } from "db";
import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";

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

const secret = process.env.NEXTAUTH_SECRET;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  try {
    await ensureDbConnected();
    const session = await getServerSession(req, res, authOptions);
    const token = await getToken({ req, secret });
    const isMarqueeRequest = req.headers["x-request-source"] === "marquee";

    if (isMarqueeRequest || (!session && !token)) {
      const courses = await Course.find(isMarqueeRequest ? {} : { published: true });
      return res.json({
        message: isMarqueeRequest
          ? "All published courses for marquee"
          : "Published courses",
        data: courses,
      });
    }

    const courses = await Course.find({});
    const email = token?.email;

    if (token?.role === "admin") {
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
