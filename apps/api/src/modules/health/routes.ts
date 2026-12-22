import { Hono } from "hono";
import type { AppBindings } from "../../lib/env";

export const healthRoutes = new Hono<AppBindings>();

healthRoutes.get("/health", (c) =>
  c.json({
    ok: true,
    service: "coursex-api",
    requestId: c.get("requestId"),
  }),
);
