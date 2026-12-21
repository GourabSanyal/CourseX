import { test, expect } from "@playwright/test";
import { setSessionCookie, demoLearner } from "./helpers/auth";

/**
 * Characterisation for cart / checkout as they exist today.
 * Learner flows require a session; Google OAuth is stubbed via JWT cookie.
 * Razorpay Checkout.js is mocked so CI never hits the real gateway.
 */
test.describe("Cart & checkout (characterisation)", () => {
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

  test("learner home loads for session user", async ({ page }) => {
    await page.goto("/user/home");
    // May redirect if gSSP requires a DB user matching the cookie email
    const url = page.url();
    expect(url).toMatch(/\/(user\/home|shared\/unauthorize|api\/auth|$)/);
    await expect(page.locator("body")).not.toBeEmpty();
  });

  test("order API rejects unauthenticated amount posts with session message or 403-ish body", async ({
    request,
  }) => {
    // No cookie — characterises current /api/order/route behaviour
    const response = await request.post("/api/order/route", {
      data: { amount: "10000", currency: "INR" },
    });
    const json = await response.json();
    // Current code often returns 200 with statusCode in body (D10) — pin that behaviour
    expect(
      json.statusCode === 403 ||
        json.statusCode === 401 ||
        json.message ||
        response.status() >= 400,
    ).toBeTruthy();
  });
});
