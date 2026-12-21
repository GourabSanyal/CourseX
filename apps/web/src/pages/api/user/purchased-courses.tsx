import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Course, User } from "db";
import { requireSession } from "@/lib/api-auth-guard";

type Course = {
  _id: string;
  description: string;
  price: number;
  imageLink: string;
  published: boolean;
};

type ErrorObj = {
  message: string;
  statusCode: number;
};

type ResponseData =
  | {
      message: string;
      data: Course[] | null;
    }
  | ErrorObj;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  try {
    await ensureDbConnected();
    const session = await requireSession(req, res);
    if (!session) return;
    {
      const email = session.user.email;
      let loggedUser = await User.findOne({ email }).populate(
        "purchasedCourses"
      );
      const courses: Course[] = loggedUser.purchasedCourses;

      if (!courses.length) {
        res.json({
          message: "You have not bought any courses yet",
          statusCode: 200,
        });
      } else {
        res.json({
          message: "These are all your courses",
          data: courses,
        });
      }
    }
  } catch (error) {
    res.json({
      message: "Error from api user/purchased-courses",
      statusCode: 401,
    });
  }
}
