import { describe, it, expect } from "vitest";
import { createPrescriptionSchema, clinicalVerifySchema } from "@/lib/validation";

describe("prescription & verification validation", () => {
  it("requires at least one medication item", () => {
    const res = createPrescriptionSchema.safeParse({
      branchId: "b1",
      patientClinicId: "c1",
      prescriberName: "Dr. Lin",
      prescriberNpi: "1234567890",
      items: [],
    });
    expect(res.success).toBe(false);
  });

  it("validates clinicalVerifySchema enum values", () => {
    expect(
      clinicalVerifySchema.safeParse({
        interactionStatus: "CLEAR",
        deaCheckPassed: true,
        counselingProvided: true,
        notes: "No interactions observed.",
      }).success
    ).toBe(true);
  });
});
