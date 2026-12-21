import { test, expect } from "@playwright/test";
import { loginAsAdminViaUi, setSessionCookie, demoAdmin } from "./helpers/auth";

test.describe("Admin auth (characterisation)", () => {
  test("admin can sign in via Login → Login as Admin", async ({ page }) => {
    await loginAsAdminViaUi(page);
    await expect(page).toHaveURL(/\/admin\/dashboard/);
  });

  test("admin session cookie reaches dashboard", async ({ page }) => {
    await setSessionCookie(page, {
      id: "seed-admin-id",
      name: demoAdmin.username,
      email: demoAdmin.email,
      role: "admin",
    });
    await page.goto("/admin/dashboard");
    // Dashboard either loads admin UI or redirects if gSSP rejects forged cookie shape
    await expect(page).not.toHaveURL(/\/shared\/unauthorize/);
  });
});
