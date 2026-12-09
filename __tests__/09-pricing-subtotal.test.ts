import { describe, it, expect } from "vitest";
import { calculatePharmacyPricing } from "@/lib/pricing";

const baseConfig = {
  taxRateBps: 0,
  maxDiscountPercent: 35,
  pharmacistCommissionBps: 0,
};

describe("pricing subtotal calculation", () => {
  it("computes integer-cent subtotals accurately", () => {
    const res = calculatePharmacyPricing({
      items: [
        { quantity: 30, unitPriceCents: 85 },
        { quantity: 10, unitPriceCents: 140 },
      ],
      config: baseConfig,
    });
    expect(res.subtotalCents).toBe(3950);
    expect(res.totalCents).toBe(3950);
  });

  it("clamps negative quantities to zero", () => {
    const res = calculatePharmacyPricing({
      items: [{ quantity: -5, unitPriceCents: 100 }],
      config: baseConfig,
    });
    expect(res.subtotalCents).toBe(0);
  });
});
