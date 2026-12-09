import { describe, it, expect } from "vitest";
import { calculatePharmacyPricing } from "@/lib/pricing";

describe("fixed-cents promo code & expiry guards", () => {
  const config = { taxRateBps: 0, maxDiscountPercent: 50, pharmacistCommissionBps: 0 };

  it("rejects expired promo codes", () => {
    const res = calculatePharmacyPricing({
      items: [{ quantity: 1, unitPriceCents: 5000 }],
      promoRule: {
        code: "OLD10",
        discountType: "FIXED_CENTS",
        value: 1000,
        maxDiscountCents: 1000,
        minSubtotalCents: 0,
        isActive: true,
        expiresAt: new Date("2020-01-01"),
      },
      config,
    });
    expect(res.promoApplied).toBe(false);
    expect(res.discountCents).toBe(0);
  });

  it("rejects promo when below minimum subtotal", () => {
    const res = calculatePharmacyPricing({
      items: [{ quantity: 1, unitPriceCents: 1000 }],
      promoRule: {
        code: "MIN50",
        discountType: "FIXED_CENTS",
        value: 500,
        maxDiscountCents: 500,
        minSubtotalCents: 5000,
        isActive: true,
      },
      config,
    });
    expect(res.promoApplied).toBe(false);
  });
});
