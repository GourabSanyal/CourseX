import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Admin, Course } from "db";
import { requireAdmin } from "@/lib/api-auth-guard";

type CourseDoc = {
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
      data: CourseDoc[] | null;
    }
  | ErrorObj;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  try {
    await ensureDbConnected();
    const session = await requireAdmin(req, res);
    if (!session) return;

    const email = session.user.email;
    const admin = await Admin.findOne({ email, role: "admin" });
    if (!admin) {
      return res.json({
        message: "You have not created any course yet!",
        statusCode: 200,
      });
    }

    const courses: CourseDoc[] = await Course.find({
      _id: { $in: admin.createdCourses },
    });
    if (!courses.length) {
      return res.json({
        message: "You have not created any course yet!",
        statusCode: 200,
      });
    }
    return res.json({ message: "This is all your courses", data: courses });
  } catch (error) {
    return res.json({
      message: "Error from api admin/your-courses",
      statusCode: 401,
    });
  }
}
