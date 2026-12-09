import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/crypto";
import { loginSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { attachSessionCookie, createUserSession } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import type { UserRole } from "@/lib/rbac";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
  const rl = checkRateLimit(`login:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid email or password format" },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    await logAuditEvent({
      action: "LOGIN_FAILED",
      entityType: "User",
      ipAddress: ip,
      metadata: { email },
    });
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  if (!user.active) {
    return NextResponse.json(
      { error: "Account is suspended. Contact pharmacy compliance." },
      { status: 403 }
    );
  }

  const session = await createUserSession({
    userId: user.id,
    email: user.email,
    role: user.role as UserRole,
    userAgent: req.headers.get("user-agent"),
    ipAddress: ip,
  });

  await logAuditEvent({
    actorId: user.id,
    actorRole: user.role,
    action: "LOGIN_SUCCEEDED",
    entityType: "Session",
    entityId: session.sessionId,
    ipAddress: ip,
  });

  const res = NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      branchId: user.branchId,
      emailVerified: user.emailVerified,
    },
  });
  attachSessionCookie(res, session.jwt, session.expiresAt);
  return res;
}
