import type { NextApiRequest, NextApiResponse } from "next";
import { Course } from "db";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Course as CourseTypes, ErrorObj } from "shared-types";
import { requireAdmin } from "@/lib/api-auth-guard";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<CourseTypes[] | ErrorObj>,
) {
  try {
    await ensureDbConnected();
    const session = await requireAdmin(req, res);
    if (!session) return;

    const { courseId } = req.query;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(400).json({
        message: "Was not able to update course, please try again",
        statusCode: 401,
      });
    }
    return res.status(200).json(course);
  } catch (error) {
    console.log("error from admin/[courseId] -> ", error);
    return res.status(500).json({
      message: "Internal server error",
      statusCode: 500,
    });
  }
}
