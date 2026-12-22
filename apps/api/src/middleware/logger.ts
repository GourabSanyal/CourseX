import { createMiddleware } from "hono/factory";
import type { AppBindings } from "../lib/env";

export const logger = createMiddleware<AppBindings>(async (c, next) => {
  const started = Date.now();
  await next();
  const ms = Date.now() - started;
  // Structured JSON — no PII (ARCHITECTURE §6)
  console.log(
    JSON.stringify({
      level: "info",
      msg: "request",
      requestId: c.get("requestId"),
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      ms,
    }),
  );
});
