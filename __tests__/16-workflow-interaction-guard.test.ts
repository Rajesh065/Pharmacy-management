import { describe, it, expect } from "vitest";
import { validateStageTransition } from "@/lib/workflow";

describe("drug interaction guardrail", () => {
  it("blocks READY_FOR_PICKUP when interactionChecked is false", () => {
    const res = validateStageTransition({
      fromStage: "PHARMACIST_VERIFY",
      toStage: "READY_FOR_PICKUP",
      actorRole: "PHARMACIST",
      interactionChecked: false,
      controlledVerified: true,
      hasControlledSubstance: false,
    });
    expect(res.valid).toBe(false);
  });
});
