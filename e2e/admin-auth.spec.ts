import { test, expect } from "@playwright/test";
import { loginAsAdminViaUi, setSessionCookie, demoAdmin } from "./helpers/auth";

test.describe("Admin auth (characterisation)", () => {
  test("admin can sign in via /sign-in", async ({ page }) => {
    await loginAsAdminViaUi(page);
    await expect(page).toHaveURL(/\/admin/);
  });

  test("admin session cookie reaches dashboard", async ({ page }) => {
    await setSessionCookie(page, {
      email: demoAdmin.email,
      password: demoAdmin.password,
      role: "admin",
    });
    await page.goto("/admin");
    await expect(page).not.toHaveURL(/\/unauthorized/);
  });
});
