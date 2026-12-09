import { describe, it, expect } from "vitest";
import { calculatePharmacyPricing } from "@/lib/pricing";

describe("tax and pharmacist commission bps", () => {
  it("computes tax on net balance and commission on subtotal", () => {
    const res = calculatePharmacyPricing({
      items: [{ quantity: 1, unitPriceCents: 10000 }],
      insuranceCoverageCents: 2000,
      config: { taxRateBps: 625, maxDiscountPercent: 35, pharmacistCommissionBps: 450 },
    });
    expect(res.taxCents).toBe(500); // 6.25% of 8000
    expect(res.totalCents).toBe(8500);
    expect(res.commissionCents).toBe(450); // 4.50% of 10000
  });
});
