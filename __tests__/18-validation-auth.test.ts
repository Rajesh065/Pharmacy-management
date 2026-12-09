import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema, resetPasswordSchema } from "@/lib/validation";

describe("auth Zod validation", () => {
  it("validates registerSchema and normalizes email", () => {
    const res = registerSchema.safeParse({
      name: "Dr. Alice",
      email: "ALICE@Clinic.ORG",
      password: "StrongPassword123",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("alice@clinic.org");
    }
  });

  it("rejects short passwords in register and reset schemas", () => {
    expect(
      registerSchema.safeParse({
        name: "Bob",
        email: "bob@test.local",
        password: "123",
      }).success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        token: "short",
        password: "123",
      }).success
    ).toBe(false);
    expect(
      loginSchema.safeParse({
        email: "not-an-email",
        password: "",
      }).success
    ).toBe(false);
  });
});
