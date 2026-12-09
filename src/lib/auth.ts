import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { generateSecureToken, hashToken } from "./crypto";
import { signJwt, verifyJwt } from "./jwt";
import type { AuthUserContext, UserRole } from "./rbac";

export const SESSION_COOKIE_NAME = "veridianrx_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function createUserSession(params: {
  userId: string;
  email: string;
  role: UserRole;
  userAgent?: string | null;
  ipAddress?: string | null;
}): Promise<{ jwt: string; sessionId: string; expiresAt: Date }> {
  const rawToken = generateSecureToken(24);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const session = await prisma.session.create({
    data: {
      userId: params.userId,
      tokenHash,
      expiresAt,
      userAgent: params.userAgent ?? null,
      ipAddress: params.ipAddress ?? null,
    },
  });

  const jwt = await signJwt({
    sub: params.userId,
    sessionId: session.id,
    role: params.role,
    email: params.email,
  });

  return { jwt, sessionId: session.id, expiresAt };
}

export function attachSessionCookie(
  response: NextResponse,
  jwt: string,
  expiresAt: Date
): void {
  response.cookies.set(SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentSessionUser(): Promise<{
  user: AuthUserContext;
  sessionId: string;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyJwt(token);
  if (!payload) return null;

  const session = await prisma.session.findUnique({
    where: { id: payload.sessionId },
    include: { user: true },
  });

  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    return null;
  }

  if (!session.user.active) {
    return null;
  }

  return {
    sessionId: session.id,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role as UserRole,
      branchId: session.user.branchId,
      emailVerified: session.user.emailVerified,
      active: session.user.active,
    },
  };
}

export async function revokeSessionById(sessionId: string): Promise<void> {
  await prisma.session.updateMany({
    where: { id: sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
