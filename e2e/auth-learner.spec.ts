import { test, expect } from "@playwright/test";

test.describe("Learner signup (A16)", () => {
  test("sign-up creates a learner session, not admin", async ({ page }) => {
    const email = `learner-${Date.now()}@coursex.dev`;
    const password = "LearnerTest123!";

    await page.goto("/sign-in");
    await page.getByRole("button", { name: /sign up as a learner/i }).click();
    await page.getByLabel(/^name$/i).fill("E2E Learner");
    await page.getByLabel(/^email$/i).fill(email);
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByRole("button", { name: /^sign up$/i }).click();

    await expect(page).toHaveURL(/\/my-courses/, { timeout: 30_000 });
    await expect(page).not.toHaveURL(/\/admin/);

    const session = await page.request.get("/api/auth/get-session");
    expect(session.ok()).toBeTruthy();
    const json = (await session.json()) as {
      user?: { role?: string; email?: string };
    };
    expect(json.user?.email).toBe(email);
    expect(json.user?.role).toBe("learner");
  });

  test("demo learner button lands on my-courses", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByRole("button", { name: /try as learner/i }).click();
    await expect(page).toHaveURL(/\/my-courses/, { timeout: 30_000 });
    await expect(page).not.toHaveURL(/\/admin/);
  });
});
