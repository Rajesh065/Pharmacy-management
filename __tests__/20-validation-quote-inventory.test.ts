import { describe, it, expect } from "vitest";
import { createQuoteSchema, inventoryBatchSchema } from "@/lib/validation";

describe("quote and inventory validation", () => {
  it("validates createQuoteSchema", () => {
    const res = createQuoteSchema.safeParse({
      branchId: "b1",
      patientClinicId: "c1",
      items: [{ description: "Amoxicillin 100ct", quantity: 10, unitPriceCents: 85 }],
    });
    expect(res.success).toBe(true);
  });

  it("rejects negative inventory quantities", () => {
    const res = inventoryBatchSchema.safeParse({
      branchId: "b1",
      medicationId: "m1",
      lotNumber: "LOT-1",
      quantityOnHand: -10,
      unitCostCents: 100,
      expiryDate: "2027-01-01",
      supplierName: "McKesson",
    });
    expect(res.success).toBe(false);
  });
});
