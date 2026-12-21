import { defineConfig } from "vitest/config";

/** Shared Vitest defaults for CourseX workspaces. */
export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.{test,spec}.{ts,tsx}", "**/*.{test,spec}.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/dist/**", "**/.next/**", "**/e2e/**"],
    passWithNoTests: true,
  },
});
