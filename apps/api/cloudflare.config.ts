import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

/**
 * CourseX API Worker (A14 — cf CLI, not Wrangler).
 * Local secrets: apps/api/.dev.vars (git-ignored). See .dev.vars.example.
 */
export default defineConfig({
  worker: {
    name: "coursex-api",
    compatibilityDate: "2026-12-22",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    env: {
      DB_CONNECTION_URL: bindings.secret(),
      BETTER_AUTH_URL: bindings.text("http://localhost:8787"),
      BETTER_AUTH_SECRET: bindings.secret(),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      RAZORPAY_KEY_ID: bindings.secret(),
      RAZORPAY_KEY_SECRET: bindings.secret(),
      RAZORPAY_WEBHOOK_SECRET: bindings.secret(),
    },
  },
});
