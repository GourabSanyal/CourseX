import { test, expect } from "@playwright/test";
import { demoCourses } from "@coursex/test-utils";

test.describe("Marquee / catalog (characterisation)", () => {
  test("marquee API returns courses for x-request-source header", async ({
    request,
  }) => {
    const response = await request.get("/api/common/all-courses", {
      headers: { "x-request-source": "marquee" },
    });
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(Array.isArray(json.data)).toBeTruthy();
    // After seed, at least one demo course title should appear
    const titles = (json.data as { title: string }[]).map((c) => c.title);
    const expected = demoCourses.map((c) => c.title);
    const overlap = expected.filter((t) => titles.includes(t));
    expect(overlap.length).toBeGreaterThan(0);
  });

  test("landing marquee shows a seeded course title", async ({ page }) => {
    await page.goto("/");
    const firstPublished = demoCourses.find((c) => c.published)!;
    await expect(page.getByText(firstPublished.title).first()).toBeVisible({
      timeout: 20_000,
    });
  });
});
