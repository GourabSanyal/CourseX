import type { NextApiRequest } from "next";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "@/lib/auth";

/** Session for Pages Router API handlers (Phase 2 bridge until Hono Worker). */
export async function getApiSession(req: NextApiRequest) {
  return auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
}

export function isAdmin(
  session: Awaited<ReturnType<typeof getApiSession>>,
): boolean {
  return session?.user?.role === "admin";
}

export function isLearner(
  session: Awaited<ReturnType<typeof getApiSession>>,
): boolean {
  const role = session?.user?.role;
  return role === "learner" || role === "user";
}
