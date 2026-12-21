import type { NextApiRequest, NextApiResponse } from "next";
import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import Razorpay from "razorpay";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Course, User } from "db";

type ResponseData = {
  message?: string;
  orderID?: string;
  amount?: number;
  currency?: string;
  keyId?: string;
  statusCode?: number;
};

const secret = process.env.NEXTAUTH_SECRET;

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID ?? "",
  key_secret: process.env.RAZORPAY_KEY_SECRET ?? "",
});

/** Create order — amount computed server-side from cart (D4/D5). */
export default async function POST(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) {
  try {
    const session = await getServerSession(req, res, authOptions);
    const token = await getToken({ req, secret });

    if (!session || !token?.email) {
      return res.status(403).json({
        message: "Session expired, please relogin to continue",
        statusCode: 403,
      });
    }

    await ensureDbConnected();
    const user = await User.findOne({ email: token.email });
    if (!user || !user.cart?.length) {
      return res.status(400).json({
        message: "Cart is empty",
        statusCode: 400,
      });
    }

    const courses = await Course.find({ _id: { $in: user.cart } });
    const amountInPaise = courses.reduce(
      (sum, c) => sum + Math.round((c.price ?? 0) * 100),
      0,
    );

    if (amountInPaise <= 0) {
      return res.status(400).json({
        message: "Invalid cart total",
        statusCode: 400,
      });
    }

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `rcp_${Date.now()}`,
    });

    return res.status(200).json({
      orderID: order.id,
      amount: amountInPaise,
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Error from order/route", error);
    return res.status(500).json({
      message: "failed to complete payment",
      statusCode: 500,
    });
  }
}
