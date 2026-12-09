import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/crypto";

describe("scrypt password hashing", () => {
  it("hashes and verifies matching passwords", () => {
    const hash = hashPassword("ClinicalRx2026!");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(verifyPassword("ClinicalRx2026!", hash)).toBe(true);
    expect(verifyPassword("WrongPass!", hash)).toBe(false);
  });

  it("uses unique random salts per hash", () => {
    const h1 = hashPassword("SamePassword123");
    const h2 = hashPassword("SamePassword123");
    expect(h1).not.toBe(h2);
  });

  it("rejects malformed stored hashes", () => {
    expect(verifyPassword("abc", "plain:hash")).toBe(false);
    expect(verifyPassword("abc", "scrypt:bad:zz")).toBe(false);
  });
});
