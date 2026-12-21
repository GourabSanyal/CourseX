import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Admin, Course } from "db";
import { ResponseData } from "shared-types";
import { requireAdmin } from "@/lib/api-auth-guard";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ message: "Method Not Allowed", data: null });
  }
  await ensureDbConnected();
  const { _id: courseId } = req.body;
  if (!courseId) {
    return res
      .status(400)
      .json({ message: "Course ID is required", data: null });
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  try {
    const admin = await Admin.findOneAndUpdate(
      { createdCourses: courseId },
      { $pull: { createdCourses: courseId } },
      { new: true },
    );

    if (!admin) {
      return res
        .status(400)
        .json({ message: "Course not found in Admin records", data: null });
    }

    const deletedCourse = await Course.findByIdAndDelete(courseId);
    if (!deletedCourse) {
      return res.status(400).json({ message: "Course not found", data: null });
    }

    res.status(200).json({
      message: "Course deleted successfully",
      data: courseId,
    });
  } catch (error) {
    console.error("Error deleting course:", error);
    res.status(500).json({
      message: "Failed to delete course, please try again",
      statusCode: 500,
    });
  }
}
