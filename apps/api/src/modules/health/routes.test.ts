import { describe, expect, it } from "vitest";
import { Hono } from "hono";
import { API_ERROR_CODES } from "@coursex/contracts/api-error";
import { app } from "../../index";
import { AppError } from "../../lib/errors";
import type { AppBindings } from "../../lib/env";
import { errorHandler, requestId } from "../../middleware";

describe("GET /api/health", () => {
  it("returns 200 with ok payload and request id", async () => {
    const res = await app.request("/api/health", {
      headers: { "x-request-id": "test-req-1" },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("x-request-id")).toBe("test-req-1");
    const body = (await res.json()) as {
      ok: boolean;
      service: string;
      requestId: string;
    };
    expect(body.ok).toBe(true);
    expect(body.service).toBe("coursex-api");
    expect(body.requestId).toBe("test-req-1");
  });
});

describe("error contract", () => {
  it("maps AppError to proper status + { error: { code, message } }", async () => {
    const probe = new Hono<AppBindings>();
    probe.use("*", requestId);
    probe.onError(errorHandler);
    probe.get("/boom", () => {
      throw new AppError(API_ERROR_CODES.VALIDATION_ERROR, "bad input", 400);
    });

    const res = await probe.request("/boom");
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body).toEqual({
      error: { code: "VALIDATION_ERROR", message: "bad input" },
    });
  });

  it("returns 404 JSON for unknown routes (never 200-with-statusCode)", async () => {
    const res = await app.request("/api/does-not-exist");
    expect(res.status).toBe(404);
    const body = (await res.json()) as {
      error: { code: string; message: string };
    };
    expect(body.error.code).toBe("NOT_FOUND");
    expect(body).not.toHaveProperty("statusCode");
  });
});
