import { z } from "zod";

/**
 * Worker bindings schema (ARCHITECTURE §5.5 / §5.8).
 * Values come from `c.env` (cf bindings + `.dev.vars`), not `process.env`.
 */
export const workerEnvSchema = z.object({
  DB_CONNECTION_URL: z.string().min(1),
  BETTER_AUTH_URL: z.string().url().optional(),
  BETTER_AUTH_SECRET: z.string().min(16).optional(),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  RAZORPAY_KEY_ID: z.string().min(1).optional(),
  RAZORPAY_KEY_SECRET: z.string().min(1).optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1).optional(),
});

export type WorkerEnv = z.infer<typeof workerEnvSchema>;

export type AppBindings = {
  Bindings: WorkerEnv;
  Variables: {
    requestId: string;
  };
};
