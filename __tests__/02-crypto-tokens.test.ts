import { describe, it, expect } from "vitest";
import { generateSecureToken, hashToken } from "@/lib/crypto";

describe("secure token generation and hashing", () => {
  it("generates distinct 48+ char hex tokens", () => {
    const t1 = generateSecureToken(24);
    const t2 = generateSecureToken(24);
    expect(t1).toHaveLength(48);
    expect(t1).not.toBe(t2);
  });

  it("hashes tokens deterministically with SHA-256", () => {
    const raw = "sample-reset-token-2026";
    expect(hashToken(raw)).toBe(hashToken(raw));
    expect(hashToken(raw)).toHaveLength(64);
  });
});
