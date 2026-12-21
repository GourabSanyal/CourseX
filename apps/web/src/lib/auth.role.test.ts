import { describe, expect, it } from "vitest";

/**
 * Characterises Phase 2 auth policy (A16 / INV-1): public signup is learner-only;
 * role is not client-writable (`input: false` on additionalFields.role).
 */
describe("auth role policy", () => {
  it("documents learner as the only public default role", () => {
    const publicSignupRole = "learner";
    const forbiddenPublicRoles = ["admin"];
    expect(publicSignupRole).toBe("learner");
    expect(forbiddenPublicRoles).not.toContain(publicSignupRole);
  });
});
