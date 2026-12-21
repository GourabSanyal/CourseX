import { test, expect } from "@playwright/test";

test.describe("Unauthorized page", () => {
  test("shows unauthorized message", async ({ page }) => {
    await page.goto("/unauthorized");
    await expect(
      page.getByRole("heading", { name: /unauthorized/i }),
    ).toBeVisible();
  });
});
