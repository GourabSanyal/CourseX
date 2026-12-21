import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { User } from "db";
import { requireSession } from "@/lib/api-auth-guard";

type ResponseData = {
  message: string;
  success: boolean;
  inCart?: boolean;
};

/** Toggle course in cart — fixes D11 (was findOneAndUpdate without update). */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed", success: false });
  }

  try {
    await ensureDbConnected();
    const session = await requireSession(req, res);
    if (!session) return;

    const courseId = req.body?.courseId as string | undefined;
    if (!courseId) {
      return res.status(400).json({ message: "courseId is required", success: false });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const isInCart = user.cart.some(
      (id: { toString: () => string }) => id.toString() === courseId,
    );

    if (isInCart) {
      user.cart = user.cart.filter(
        (id: { toString: () => string }) => id.toString() !== courseId,
      );
      await user.save();
      return res.json({
        message: "Removed from cart",
        success: true,
        inCart: false,
      });
    }

    user.cart.push(courseId as never);
    await user.save();
    return res.json({
      message: "Added to cart",
      success: true,
      inCart: true,
    });
  } catch (error) {
    console.error("addToCart error", error);
    return res.status(500).json({ message: "Server error", success: false });
  }
}
