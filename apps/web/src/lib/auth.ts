import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { getMongoForAuth } from "@/lib/mongo-client";
import { ensureDbConnected } from "@/lib/dbConnect";
import { Admin, User as UserDb } from "db";

const { client, db, useTransactions } = getMongoForAuth();

const googleId =
  process.env.GOOGLE_CLIENT_ID ?? process.env.NEXT_GOOGLE_CLIENT_ID;
const googleSecret =
  process.env.GOOGLE_CLIENT_SECRET ?? process.env.NEXT_GOOGLE_CLIENT_SECRET;

/**
 * Better Auth — single user collection with `role` (A16 / Phase 2).
 * Public signup always lands as `learner`; admin only via seed/script.
 */
export const auth = betterAuth({
  appName: "CourseX",
  database: useTransactions
    ? mongodbAdapter(db, { client })
    : mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    autoSignIn: true,
  },
  socialProviders: googleId && googleSecret
    ? {
        google: {
          clientId: googleId,
          clientSecret: googleSecret,
        },
      }
    : undefined,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "learner",
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 20,
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await ensureDbConnected();
          const role = (user as { role?: string }).role ?? "learner";
          if (role === "admin") {
            await Admin.findOneAndUpdate(
              { email: user.email },
              {
                $setOnInsert: {
                  username: user.name,
                  email: user.email,
                  role: "admin",
                  createdCourses: [],
                },
              },
              { upsert: true },
            );
          } else {
            await UserDb.findOneAndUpdate(
              { email: user.email },
              {
                $setOnInsert: {
                  username: user.name,
                  email: user.email,
                  role: "user",
                  cart: [],
                  purchasedCourses: [],
                },
              },
              { upsert: true },
            );
          }
        },
      },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
