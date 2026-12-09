import { describe, it, expect } from "vitest";
import { calculatePharmacyPricing } from "@/lib/pricing";

describe("percentage promo code & global cap", () => {
  it("caps promo discount by global maxDiscountPercent", () => {
    const res = calculatePharmacyPricing({
      items: [{ quantity: 1, unitPriceCents: 10000 }],
      promoRule: {
        code: "MEGA50",
        discountType: "PERCENT",
        value: 50,
        maxDiscountCents: 50000,
        minSubtotalCents: 0,
        isActive: true,
      },
      config: { taxRateBps: 0, maxDiscountPercent: 25, pharmacistCommissionBps: 0 },
    });
    expect(res.promoApplied).toBe(true);
    expect(res.discountCents).toBe(2500);
    expect(res.totalCents).toBe(7500);
  });
});
