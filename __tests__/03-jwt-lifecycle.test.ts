import { describe, it, expect } from "vitest";
import { signJwt, verifyJwt } from "@/lib/jwt";

describe("JWT lifecycle", () => {
  it("signs and verifies valid payload", async () => {
    const token = await signJwt({
      sub: "user_1",
      sessionId: "sess_1",
      role: "PHARMACIST",
      email: "pharmacist@veridianrx.local",
    });
    const decoded = await verifyJwt(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.sub).toBe("user_1");
    expect(decoded?.role).toBe("PHARMACIST");
  });

  it("rejects tampered JWT tokens", async () => {
    const token = await signJwt({
      sub: "user_1",
      sessionId: "sess_1",
      role: "CLIENT",
      email: "client@veridianrx.local",
    });
    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifyJwt(tampered)).toBeNull();
  });
});
