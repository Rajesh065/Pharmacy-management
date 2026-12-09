import { describe, it, expect } from "vitest";
import { registerSchema } from "@/lib/validation";

describe("public registration privilege escalation guard", () => {
  it("strips any injected role field from registerSchema output", () => {
    const parsed = registerSchema.parse({
      name: "Attacker",
      email: "attacker@test.local",
      password: "Password123!",
      role: "OWNER",
    } as unknown);
    expect("role" in parsed).toBe(false);
  });
});
