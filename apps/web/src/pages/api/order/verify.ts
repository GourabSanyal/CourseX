import type { NextApiRequest, NextApiResponse } from "next";
import { createHmac } from "node:crypto";
import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import { ensureDbConnected } from "@/lib/dbConnect";
import { User } from "db";

type ResponseData = { success: boolean; message: string };

const secret = process.env.NEXTAUTH_SECRET;

/**
 * Verify Razorpay payment signature, enroll courses, clear cart (D4).
 * Demo/test mode uses the same HMAC check as live.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method Not Allowed" });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    const token = await getToken({ req, secret });
    if (!session || !token?.email) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing payment fields" });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ success: false, message: "Payments not configured" });
    }

    const expected = createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Invalid payment signature" });
    }

    await ensureDbConnected();
    const user = await User.findOne({ email: token.email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const cartIds = user.cart ?? [];
    for (const courseId of cartIds) {
      if (!user.purchasedCourses.some((id: { equals: (x: unknown) => boolean }) => id.equals(courseId))) {
        user.purchasedCourses.push(courseId);
      }
    }
    user.cart = [];
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified — courses added to your library",
    });
  } catch (error) {
    console.error("order/verify", error);
    return res.status(500).json({ success: false, message: "Verification failed" });
  }
}
