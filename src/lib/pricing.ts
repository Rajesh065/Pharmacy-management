export interface PricingLineItemInput {
  quantity: number;
  unitPriceCents: number;
}

export interface PromoRuleInput {
  code: string;
  discountType: string; // PERCENT | FIXED_CENTS
  value: number;
  maxDiscountCents: number;
  minSubtotalCents: number;
  isActive: boolean;
  expiresAt?: Date | null;
}

export interface GlobalPricingConfigInput {
  taxRateBps: number;
  maxDiscountPercent: number;
  pharmacistCommissionBps: number;
}

export interface PricingCalculationResult {
  subtotalCents: number;
  insuranceCoverageCents: number;
  discountCents: number;
  taxCents: number;
  commissionCents: number;
  totalCents: number;
  promoApplied: boolean;
  promoMessage?: string;
}

/**
 * Server-verified pharmacy pricing calculation for prescriptions and quotes.
 * All monetary values are computed in integer cents to prevent floating-point drift.
 */
export function calculatePharmacyPricing(params: {
  items: PricingLineItemInput[];
  insuranceCoverageCents?: number;
  promoRule?: PromoRuleInput | null;
  config: GlobalPricingConfigInput;
  now?: Date;
}): PricingCalculationResult {
  const now = params.now ?? new Date();
  const subtotalCents = params.items.reduce((sum, item) => {
    const qty = Math.max(0, Math.floor(item.quantity));
    const unit = Math.max(0, Math.floor(item.unitPriceCents));
    return sum + qty * unit;
  }, 0);

  const insuranceCoverageCents = Math.min(
    subtotalCents,
    Math.max(0, Math.floor(params.insuranceCoverageCents ?? 0))
  );

  let discountCents = 0;
  let promoApplied = false;
  let promoMessage: string | undefined;

  if (params.promoRule) {
    const rule = params.promoRule;
    const isExpired = rule.expiresAt ? rule.expiresAt.getTime() < now.getTime() : false;
    if (!rule.isActive) {
      promoMessage = "Promo code is inactive";
    } else if (isExpired) {
      promoMessage = "Promo code has expired";
    } else if (subtotalCents < rule.minSubtotalCents) {
      promoMessage = `Minimum subtotal of $${(rule.minSubtotalCents / 100).toFixed(2)} required`;
    } else {
      const rawDiscount =
        rule.discountType === "PERCENT"
          ? Math.round((subtotalCents * rule.value) / 100)
          : rule.value;
      const globalCapCents = Math.round(
        (subtotalCents * params.config.maxDiscountPercent) / 100
      );
      discountCents = Math.min(
        rawDiscount,
        rule.maxDiscountCents,
        globalCapCents,
        Math.max(0, subtotalCents - insuranceCoverageCents)
      );
      promoApplied = discountCents > 0;
      promoMessage = promoApplied ? `Applied ${rule.code}` : "No discount applicable";
    }
  }

  const taxableBaseCents = Math.max(
    0,
    subtotalCents - insuranceCoverageCents - discountCents
  );
  const taxCents = Math.round(
    (taxableBaseCents * params.config.taxRateBps) / 10_000
  );
  const totalCents = taxableBaseCents + taxCents;
  const commissionCents = Math.round(
    (subtotalCents * params.config.pharmacistCommissionBps) / 10_000
  );

  return {
    subtotalCents,
    insuranceCoverageCents,
    discountCents,
    taxCents,
    commissionCents,
    totalCents,
    promoApplied,
    promoMessage,
  };
}

export function formatCurrencyCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
