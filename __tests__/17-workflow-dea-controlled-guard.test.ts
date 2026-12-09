import { describe, it, expect } from "vitest";
import { validateStageTransition } from "@/lib/workflow";

describe("DEA controlled substance guardrail", () => {
  it("blocks release of controlled Rx without controlledVerified", () => {
    const blocked = validateStageTransition({
      fromStage: "PHARMACIST_VERIFY",
      toStage: "READY_FOR_PICKUP",
      actorRole: "PHARMACIST",
      interactionChecked: true,
      controlledVerified: false,
      hasControlledSubstance: true,
    });
    expect(blocked.valid).toBe(false);

    const allowed = validateStageTransition({
      fromStage: "PHARMACIST_VERIFY",
      toStage: "READY_FOR_PICKUP",
      actorRole: "PHARMACIST",
      interactionChecked: true,
      controlledVerified: true,
      hasControlledSubstance: true,
    });
    expect(allowed.valid).toBe(true);
  });
});
