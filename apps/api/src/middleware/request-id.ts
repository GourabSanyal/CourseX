import { createMiddleware } from "hono/factory";
import type { AppBindings } from "../lib/env";

export const requestId = createMiddleware<AppBindings>(async (c, next) => {
  const incoming = c.req.header("x-request-id");
  const id = incoming && incoming.length > 0 ? incoming : crypto.randomUUID();
  c.set("requestId", id);
  c.header("x-request-id", id);
  await next();
});
