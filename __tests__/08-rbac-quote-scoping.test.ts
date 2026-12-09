import { describe, it, expect } from "vitest";
import { canAccessQuote, type AuthUserContext } from "@/lib/rbac";

const nycManager: AuthUserContext = {
  id: "mgr_nyc",
  email: "mgr@veridianrx.local",
  name: "NYC Manager",
  role: "MANAGER",
  branchId: "branch_nyc",
  emailVerified: true,
  active: true,
};

describe("quote scoping", () => {
  it("isolates branch managers to their own branch quotes", () => {
    expect(
      canAccessQuote(nycManager, {
        branchId: "branch_nyc",
        patientClinic: { ownerUserId: "c1" },
      })
    ).toBe(true);

    expect(
      canAccessQuote(nycManager, {
        branchId: "branch_bos",
        patientClinic: { ownerUserId: "c1" },
      })
    ).toBe(false);
  });
});
