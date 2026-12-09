import type { UserRole } from "./rbac";

export const RX_STAGES = [
  "RECEIVED",
  "INSURANCE_CHECK",
  "COMPOUNDING_PACKING",
  "PHARMACIST_VERIFY",
  "READY_FOR_PICKUP",
  "DISPENSED",
  "CANCELLED",
] as const;

export type RxStage = (typeof RX_STAGES)[number];

export const RX_STAGE_LABELS: Record<RxStage, string> = {
  RECEIVED: "Received",
  INSURANCE_CHECK: "Insurance & Copay Check",
  COMPOUNDING_PACKING: "Compounding & Packing",
  PHARMACIST_VERIFY: "Pharmacist Clinical Verify",
  READY_FOR_PICKUP: "Ready for Pickup / Delivery",
  DISPENSED: "Dispensed",
  CANCELLED: "Cancelled",
};

const ALLOWED_TRANSITIONS: Record<RxStage, readonly RxStage[]> = {
  RECEIVED: ["INSURANCE_CHECK", "CANCELLED"],
  INSURANCE_CHECK: ["COMPOUNDING_PACKING", "CANCELLED"],
  COMPOUNDING_PACKING: ["PHARMACIST_VERIFY", "CANCELLED"],
  PHARMACIST_VERIFY: ["READY_FOR_PICKUP", "COMPOUNDING_PACKING", "CANCELLED"],
  READY_FOR_PICKUP: ["DISPENSED", "CANCELLED"],
  DISPENSED: [],
  CANCELLED: [],
};

export interface TransitionGuardInput {
  fromStage: RxStage;
  toStage: RxStage;
  actorRole: UserRole;
  interactionChecked: boolean;
  controlledVerified: boolean;
  hasControlledSubstance: boolean;
}

export function validateStageTransition(input: TransitionGuardInput): {
  valid: boolean;
  reason?: string;
} {
  if (input.actorRole === "CLIENT") {
    return { valid: false, reason: "Clients cannot advance prescription stages" };
  }

  const allowed = ALLOWED_TRANSITIONS[input.fromStage] ?? [];
  if (!allowed.includes(input.toStage)) {
    return {
      valid: false,
      reason: `Cannot transition from ${input.fromStage} to ${input.toStage}`,
    };
  }

  if (
    input.toStage === "READY_FOR_PICKUP" ||
    input.toStage === "DISPENSED"
  ) {
    if (!input.interactionChecked) {
      return {
        valid: false,
        reason: "Clinical drug-interaction check must be completed before verification release",
      };
    }
    if (input.hasControlledSubstance && !input.controlledVerified) {
      return {
        valid: false,
        reason: "DEA controlled-substance verification is required before release",
      };
    }
  }

  if (
    input.toStage === "READY_FOR_PICKUP" &&
    input.actorRole !== "PHARMACIST" &&
    input.actorRole !== "MANAGER" &&
    input.actorRole !== "OWNER" &&
    input.actorRole !== "ADMIN"
  ) {
    return {
      valid: false,
      reason: "Only licensed staff can sign off Pharmacist Clinical Verify",
    };
  }

  return { valid: true };
}
