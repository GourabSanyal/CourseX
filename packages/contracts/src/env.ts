import { z } from "zod";

/**
 * Environment schema skeleton (ARCHITECTURE §5.8).
 * Validated at process startup once apps wire `loadEnv()`.
 * Variable names match current Vercel until Phase 2/3 renames.
 */
export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DB_CONNECTION_URL: z.string().min(1, "DB_CONNECTION_URL is required"),
  NEXTAUTH_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(16),
  NEXT_GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  NEXT_GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  RAZORPAY_KEY_ID: z.string().min(1).optional(),
  RAZORPAY_KEY_SECRET: z.string().min(1).optional(),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().min(1).optional(),
  NEXT_PUBLIC_PAYMENTS_MODE: z.enum(["demo", "live"]).default("demo"),
  API_ORIGIN: z.string().url().optional(),
  VERCEL_URL: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(
  source: Record<string, string | undefined> = process.env,
): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${details}`);
  }
  return result.data;
}
