import AxeBuilder from "@axe-core/playwright";
import { type Page, expect } from "@playwright/test";

/** Soft a11y check for characterisation — logs serious+critical; does not fail the suite yet. */
export async function checkA11y(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();

  const serious = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );

  if (serious.length > 0) {
    console.warn(
      `[a11y:${label}] ${serious.length} serious/critical violation(s):`,
      serious.map((v) => `${v.id}: ${v.help}`).join("; "),
    );
  }

  // Characterisation: assert the scan ran; zero-violation gate starts after redesign (Slice 1.6).
  expect(results.violations).toBeDefined();
}
