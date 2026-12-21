import type { NextApiRequest, NextApiResponse } from "next";
import { getApiSession, isAdmin } from "@/lib/api-session";

type Denied = { message: string; statusCode: number };

/** Returns session or writes 403 and null. */
export async function requireSession(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<NonNullable<Awaited<ReturnType<typeof getApiSession>>> | null> {
  const session = await getApiSession(req);
  if (!session?.user?.email) {
    res.status(403).json({
      message: "Session expired, please relogin to continue",
      statusCode: 403,
    } satisfies Denied);
    return null;
  }
  return session;
}

export async function requireAdmin(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<NonNullable<Awaited<ReturnType<typeof getApiSession>>> | null> {
  const session = await requireSession(req, res);
  if (!session) return null;
  if (!isAdmin(session)) {
    res.status(403).json({
      message: "Session expired, please relogin to continue",
      statusCode: 403,
    } satisfies Denied);
    return null;
  }
  return session;
}
