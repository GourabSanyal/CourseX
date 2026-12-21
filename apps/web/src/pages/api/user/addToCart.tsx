import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDbConnected } from "@/lib/dbConnect";
import { User } from "db";
import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";

type ResponseData = {
  message: string;
  success: boolean;
  inCart?: boolean;
};

const secret = process.env.NEXTAUTH_SECRET;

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
    const session = await getServerSession(req, res, authOptions);
    const token = await getToken({ req, secret });

    if (!session || !token?.email) {
      return res.status(403).json({
        message: "Session expired, please relogin to continue",
        success: false,
      });
    }

    const courseId = req.body?.courseId as string | undefined;
    if (!courseId) {
      return res.status(400).json({ message: "courseId is required", success: false });
    }

    const user = await User.findOne({ email: token.email });
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const isInCart = user.cart.some(
      (id: { toString: () => string }) => id.toString() === courseId,
    );

    if (isInCart) {
      user.cart.pull(courseId);
    } else {
      user.cart.push(courseId);
    }
    await user.save();

    return res.status(200).json({
      message: isInCart ? "Items removed from cart" : "Item added to cart",
      success: true,
      inCart: !isInCart,
    });
  } catch (error) {
    console.error("error in add to cart API", error);
    return res.status(500).json({
      message: "Error from api user/addToCart",
      success: false,
    });
  }
}
