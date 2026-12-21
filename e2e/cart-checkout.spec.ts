import { test, expect } from "@playwright/test";
import { setSessionCookie, demoLearner } from "./helpers/auth";

test.describe("Cart & checkout", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { Razorpay: unknown }).Razorpay = class {
        constructor(public options: { handler?: (r: unknown) => void }) {}
        open() {
          this.options.handler?.({
            razorpay_payment_id: "pay_test",
            razorpay_order_id: "order_test",
            razorpay_signature: "sig_test",
          });
        }
        on() {}
      };
    });

    await setSessionCookie(page, {
      id: "seed-learner-id",
      name: demoLearner.username,
      email: demoLearner.email,
      role: "user",
    });
  });

  test("learner library route loads", async ({ page }) => {
    await page.goto("/my-courses");
    await expect(page.locator("body")).not.toBeEmpty();
  });

  test("order API rejects unauthenticated posts", async ({ playwright }) => {
    const context = await playwright.request.newContext();
    const response = await context.post("http://localhost:3000/api/order/route", {
      data: {},
    });
    expect(response.status() === 403 || response.status() >= 400).toBeTruthy();
    const json = await response.json();
    expect(json.message || json.statusCode).toBeTruthy();
    await context.dispose();
  });
});
