import { describe, it, expect } from "vitest";
import { validateStageTransition } from "@/lib/workflow";

describe("client workflow restriction", () => {
  it("prevents CLIENT from advancing prescription stages", () => {
    const res = validateStageTransition({
      fromStage: "RECEIVED",
      toStage: "INSURANCE_CHECK",
      actorRole: "CLIENT",
      interactionChecked: true,
      controlledVerified: true,
      hasControlledSubstance: false,
    });
    expect(res.valid).toBe(false);
  });
});
