import { test, expect } from "@playwright/test";

test.describe("Unauthorized page (characterisation)", () => {
  test("shows unauthorized message", async ({ page }) => {
    await page.goto("/shared/unauthorize");
    await expect(
      page.getByText(/unauthorize|please login/i),
    ).toBeVisible();
  });
});
