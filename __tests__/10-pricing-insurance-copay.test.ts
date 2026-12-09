import { describe, it, expect } from "vitest";
import { calculatePharmacyPricing } from "@/lib/pricing";

describe("insurance coverage calculation", () => {
  it("caps insurance coverage at subtotal", () => {
    const res = calculatePharmacyPricing({
      items: [{ quantity: 10, unitPriceCents: 500 }],
      insuranceCoverageCents: 99999,
      config: { taxRateBps: 625, maxDiscountPercent: 35, pharmacistCommissionBps: 450 },
    });
    expect(res.subtotalCents).toBe(5000);
    expect(res.insuranceCoverageCents).toBe(5000);
    expect(res.totalCents).toBe(0);
  });
});
