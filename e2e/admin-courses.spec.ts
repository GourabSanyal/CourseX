import { test, expect } from "@playwright/test";
import { loginAsAdminViaUi } from "./helpers/auth";

test.describe("Admin courses", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdminViaUi(page);
  });

  test("dashboard loads", async ({ page }) => {
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator("body")).toContainText(/admin|course|dashboard/i);
  });

  test("new course page is reachable", async ({ page }) => {
    await page.goto("/admin/courses/new");
    await expect(page.getByLabel(/title/i)).toBeVisible();
  });
});
