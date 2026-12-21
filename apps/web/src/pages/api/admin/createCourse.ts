import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Admin, Course } from "db";
import { ResponseData } from "shared-types";
import { requireAdmin } from "@/lib/api-auth-guard";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  try {
    await ensureDbConnected();
    const session = await requireAdmin(req, res);
    if (!session) return;

    const adminEmail = session.user.email;
    const course = new Course(req.body);

    await course.save();

    await Admin.findOneAndUpdate(
      { email: adminEmail },
      { $push: { createdCourses: course._id } },
    );

    res
      .status(201)
      .json({ message: "Course created successfully", data: course });
  } catch (error) {
    console.error("Error creating course:", error);
    res.status(500).json({
      message: "Failed to add course, please try again",
      statusCode: 500,
    });
  }
}
