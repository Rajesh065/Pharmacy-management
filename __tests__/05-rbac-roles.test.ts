import { describe, it, expect } from "vitest";
import { hasRequiredRole, isElevatedRole, isStaffRole } from "@/lib/rbac";

describe("RBAC role helpers", () => {
  it("identifies elevated roles", () => {
    expect(isElevatedRole("OWNER")).toBe(true);
    expect(isElevatedRole("ADMIN")).toBe(true);
    expect(isElevatedRole("MANAGER")).toBe(false);
    expect(isElevatedRole("CLIENT")).toBe(false);
  });

  it("identifies staff roles and excludes CLIENT", () => {
    expect(isStaffRole("PHARMACIST")).toBe(true);
    expect(isStaffRole("MANAGER")).toBe(true);
    expect(isStaffRole("CLIENT")).toBe(false);
  });

  it("checks required role membership", () => {
    expect(hasRequiredRole("PHARMACIST", ["OWNER", "PHARMACIST"])).toBe(true);
    expect(hasRequiredRole("CLIENT", ["OWNER", "PHARMACIST"])).toBe(false);
  });
});
