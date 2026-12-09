import { describe, it, expect } from "vitest";
import { canAccessPrescription, type AuthUserContext } from "@/lib/rbac";

const clientUser: AuthUserContext = {
  id: "client_1",
  email: "c1@veridianrx.local",
  name: "Clinic 1",
  role: "CLIENT",
  branchId: null,
  emailVerified: true,
  active: true,
};

describe("prescription ownership scoping", () => {
  it("allows CLIENT to access only their own clinic prescriptions", () => {
    expect(
      canAccessPrescription(clientUser, {
        branchId: "b1",
        patientClinic: { ownerUserId: "client_1" },
      })
    ).toBe(true);

    expect(
      canAccessPrescription(clientUser, {
        branchId: "b1",
        patientClinic: { ownerUserId: "client_2" },
      })
    ).toBe(false);
  });
});
