import { describe, it, expect, beforeEach } from "vitest";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

describe("rate limiter", () => {
  beforeEach(() => {
    resetRateLimit();
  });

  it("allows requests within limit and blocks once exceeded", () => {
    expect(checkRateLimit("login:1.1.1.1", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("login:1.1.1.1", 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit("login:1.1.1.1", 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("isolates buckets by key", () => {
    checkRateLimit("login:a", 1, 60_000);
    expect(checkRateLimit("login:a", 1, 60_000).allowed).toBe(false);
    expect(checkRateLimit("login:b", 1, 60_000).allowed).toBe(true);
  });
});
