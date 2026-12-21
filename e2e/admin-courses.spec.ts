import { test, expect } from "@playwright/test";
import { loginAsAdminViaUi } from "./helpers/auth";

test.describe("Admin courses (characterisation)", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdminViaUi(page);
  });

  test("dashboard loads course tabs or empty state", async ({ page }) => {
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    // Current UI uses MUI Tabs ("Your Courses" / all courses) or course cards
    const body = page.locator("body");
    await expect(body).toContainText(/course|dashboard|add|create|tab/i);
  });

  test("add course page is reachable", async ({ page }) => {
    await page.goto("/admin/addCourse");
    await expect(page.locator("body")).toContainText(/title|description|price|course/i);
  });
});
