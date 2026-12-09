import { describe, it, expect } from "vitest";
import { canAccessBranch, type AuthUserContext } from "@/lib/rbac";

const makeUser = (role: AuthUserContext["role"], branchId: string | null): AuthUserContext => ({
  id: "u1",
  email: "u@veridianrx.local",
  name: "Test",
  role,
  branchId,
  emailVerified: true,
  active: true,
});

describe("branch scoping", () => {
  it("allows OWNER and ADMIN across all branches", () => {
    expect(canAccessBranch(makeUser("OWNER", null), "branch_nyc")).toBe(true);
    expect(canAccessBranch(makeUser("ADMIN", null), "branch_sfo")).toBe(true);
  });

  it("restricts MANAGER and PHARMACIST to assigned branch", () => {
    const bosPharm = makeUser("PHARMACIST", "branch_bos");
    expect(canAccessBranch(bosPharm, "branch_bos")).toBe(true);
    expect(canAccessBranch(bosPharm, "branch_nyc")).toBe(false);
  });

  it("denies CLIENT branch management access", () => {
    expect(canAccessBranch(makeUser("CLIENT", null), "branch_bos")).toBe(false);
  });
});
