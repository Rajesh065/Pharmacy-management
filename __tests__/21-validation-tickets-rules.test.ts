import { describe, it, expect } from "vitest";
import { supportTicketSchema, counselingSchema, globalRulesSchema } from "@/lib/validation";

describe("tickets, counseling, and global rules validation", () => {
  it("rejects out-of-range tax or discount rules", () => {
    expect(
      globalRulesSchema.safeParse({
        taxRateBps: 99999,
        maxDiscountPercent: 95,
        pharmacistCommissionBps: 450,
        controlledSubstanceDualVerify: true,
      }).success
    ).toBe(false);
  });

  it("validates supportTicketSchema and counselingSchema", () => {
    expect(
      supportTicketSchema.safeParse({
        subject: "Refill pickup timing",
        description: "Need morning courier slot for Boston hub.",
        category: "REFILL",
      }).success
    ).toBe(true);

    expect(
      counselingSchema.safeParse({
        prescriptionId: "rx_1",
        channel: "PHONE",
        durationMinutes: 8,
        summary: "Discussed dosing with patient.",
      }).success
    ).toBe(true);
  });
});
