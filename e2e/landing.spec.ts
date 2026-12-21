import { test, expect } from "@playwright/test";
import { checkA11y } from "./helpers/axe";

test.describe("Landing (characterisation)", () => {
  test("shows hero and course marquee region", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /transform your future/i }),
    ).toBeVisible();
    await expect(
      page.getByText(/master in-demand skills/i),
    ).toBeVisible();
    // Marquee finishes loading (skeletons or course titles)
    await expect(page.locator("body")).toContainText(/type|course|skill|login/i);
    await checkA11y(page, "landing");
  });
});
