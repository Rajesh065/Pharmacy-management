import { SignJWT, jwtVerify } from "jose";

export interface JwtPayloadData {
  sub: string;
  sessionId: string;
  role: string;
  email: string;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "veridianrx-dev-jwt-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function signJwt(
  payload: JwtPayloadData,
  expiresIn = "7d"
): Promise<string> {
  return new SignJWT({
    sessionId: payload.sessionId,
    role: payload.role,
    email: payload.email,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecretKey());
}

export async function verifyJwt(token: string): Promise<JwtPayloadData | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.sessionId !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      sessionId: payload.sessionId,
      role: payload.role,
      email: payload.email,
    };
  } catch {
    return null;
  }
}
