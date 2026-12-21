import { type Page, expect } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { demoAdmin, demoLearner } from "@coursex/test-utils/fixtures";

const secret = process.env.NEXTAUTH_SECRET;

/** Inject a NextAuth JWT session cookie (characterisation helper). */
export async function setSessionCookie(
  page: Page,
  user: {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
  },
): Promise<void> {
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET must be set (via .env.dev)");
  }

  const token = await encode({
    token: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      sub: user.id,
    },
    secret,
  });

  await page.context().addCookies([
    {
      name: "next-auth.session-token",
      value: token,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
      secure: false,
    },
  ]);
}

export async function loginAsAdminViaUi(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: /^login$/i }).first().click();
  await page.getByRole("button", { name: /login as admin/i }).click();
  await expect(page.getByText(/admin sign in/i)).toBeVisible();

  await page.getByLabel(/^email$/i).fill(demoAdmin.email);
  await page.getByLabel(/^password$/i).fill(demoAdmin.password);
  await page.getByRole("button", { name: /^sign in$/i }).click();

  await expect(page).toHaveURL(/\/admin\/dashboard/, { timeout: 30_000 });
}

export { demoAdmin, demoLearner };
