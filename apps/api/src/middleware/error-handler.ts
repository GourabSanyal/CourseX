import type { ErrorHandler } from "hono";
import { API_ERROR_CODES } from "@coursex/contracts/api-error";
import { AppError } from "../lib/errors";
import type { AppBindings } from "../lib/env";

/** Global error handler — never returns 200-with-error (D10). */
export const errorHandler: ErrorHandler<AppBindings> = (err, c) => {
  const requestId = c.get("requestId");

  if (err instanceof AppError) {
    return c.json(err.toJSON(), err.status);
  }

  console.error(
    JSON.stringify({
      level: "error",
      msg: "unhandled",
      requestId,
      error: err instanceof Error ? err.message : String(err),
    }),
  );

  return c.json(
    {
      error: {
        code: API_ERROR_CODES.INTERNAL,
        message: "Internal server error",
      },
    },
    500,
  );
};
