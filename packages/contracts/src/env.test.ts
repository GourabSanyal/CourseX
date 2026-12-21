import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("accepts a minimal valid env", () => {
    const env = parseEnv({
      DB_CONNECTION_URL: "mongodb://127.0.0.1:27017/coursex-dev",
      BETTER_AUTH_URL: "http://localhost:3000",
      BETTER_AUTH_SECRET: "local-dev-secret-at-least-16",
    });
    expect(env.NEXT_PUBLIC_PAYMENTS_MODE).toBe("demo");
  });

  it("fails when DB_CONNECTION_URL is missing", () => {
    expect(() =>
      parseEnv({
        BETTER_AUTH_URL: "http://localhost:3000",
        BETTER_AUTH_SECRET: "local-dev-secret-at-least-16",
      }),
    ).toThrow(/DB_CONNECTION_URL/);
  });
});
