import { Hono } from "hono";
import type { AppBindings } from "./lib/env";
import { errorHandler, logger, requestId } from "./middleware";
import { healthRoutes } from "./modules/health/routes";

/**
 * CourseX API — Hono on Cloudflare Workers (Phase 3).
 * Middleware order (ARCHITECTURE §5.5):
 * requestId → logger → errorHandler → (dbConnect → session later) → routes
 */
const app = new Hono<AppBindings>();

app.use("*", requestId);
app.use("*", logger);
app.onError(errorHandler);

app.route("/api", healthRoutes);

app.notFound((c) =>
  c.json(
    {
      error: {
        code: "NOT_FOUND",
        message: `No route for ${c.req.method} ${c.req.path}`,
      },
    },
    404,
  ),
);

export default app;
export { app };
