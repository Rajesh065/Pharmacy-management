import { describe, it, expect } from "vitest";
import { validateStageTransition } from "@/lib/workflow";

describe("prescription stage transitions", () => {
  it("allows valid sequential transitions", () => {
    const res = validateStageTransition({
      fromStage: "RECEIVED",
      toStage: "INSURANCE_CHECK",
      actorRole: "PHARMACIST",
      interactionChecked: false,
      controlledVerified: false,
      hasControlledSubstance: false,
    });
    expect(res.valid).toBe(true);
  });

  it("blocks invalid stage skips", () => {
    const res = validateStageTransition({
      fromStage: "RECEIVED",
      toStage: "DISPENSED",
      actorRole: "OWNER",
      interactionChecked: true,
      controlledVerified: true,
      hasControlledSubstance: false,
    });
    expect(res.valid).toBe(false);
  });
});
