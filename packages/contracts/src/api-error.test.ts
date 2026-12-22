import { describe, expect, it } from "vitest";
import { apiErrorBodySchema, API_ERROR_CODES } from "./api-error";

describe("apiErrorBodySchema", () => {
  it("accepts the Phase 3 error contract", () => {
    const parsed = apiErrorBodySchema.parse({
      error: {
        code: API_ERROR_CODES.COURSE_NOT_FOUND,
        message: "Course not found",
      },
    });
    expect(parsed.error.code).toBe("COURSE_NOT_FOUND");
  });

  it("rejects legacy 200-with-statusCode shapes", () => {
    expect(() =>
      apiErrorBodySchema.parse({
        message: "Session expired",
        statusCode: 403,
      }),
    ).toThrow();
  });
});
