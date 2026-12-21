import { type Page, expect } from "@playwright/test";
import { demoAdmin, demoLearner } from "@coursex/test-utils/fixtures";

/** Sign in via Better Auth email endpoint; cookies attach to the page context. */
export async function loginViaApi(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  const response = await page.request.post("/api/auth/sign-in/email", {
    data: { email, password },
  });
  expect(response.ok(), await response.text()).toBeTruthy();
}

export async function setSessionCookie(
  page: Page,
  user: {
    email: string;
    password: string;
    role: "admin" | "learner" | "user";
  },
): Promise<void> {
  await loginViaApi(page, user.email, user.password);
}

export async function loginAsAdminViaUi(page: Page): Promise<void> {
  await page.goto("/sign-in");
  await page.getByLabel(/^email$/i).fill(demoAdmin.email);
  await page.getByLabel(/^password$/i).fill(demoAdmin.password);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(/\/admin/, { timeout: 30_000 });
}

export { demoAdmin, demoLearner };
