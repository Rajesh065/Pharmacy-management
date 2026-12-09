import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSecureToken, hashPassword, hashToken } from "@/lib/crypto";
import { registerSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchEmailOrOutbox } from "@/lib/outbox";
import { logAuditEvent } from "@/lib/audit";
import { attachSessionCookie, createUserSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, email, password, phone } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
  }

  const passwordHash = hashPassword(password);

  // Public registration ALWAYS assigns CLIENT regardless of any client-supplied fields
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      phone: phone ?? null,
      role: "CLIENT",
      emailVerified: false,
      active: true,
    },
  });

  // Provision a default PartnerClinic / Patient profile if a branch exists
  const defaultBranch = await prisma.pharmacyBranch.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  if (defaultBranch) {
    await prisma.partnerClinic.create({
      data: {
        name,
        type: "PATIENT",
        email,
        phone: phone || "(000) 000-0000",
        address: "Pending portal address update",
        branchId: defaultBranch.id,
        ownerUserId: user.id,
      },
    });
  }

  const rawToken = generateSecureToken(24);
  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      email: user.email,
      tokenHash: hashToken(rawToken),
      type: "EMAIL_VERIFY",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  await dispatchEmailOrOutbox({
    toEmail: user.email,
    subject: "Verify your VeridianRx Portal account",
    body: `Verify your email by visiting: ${baseUrl}/verify-email?token=${rawToken}`,
    type: "EMAIL_VERIFY",
    tokenPreview: rawToken,
  });

  await logAuditEvent({
    actorId: user.id,
    actorRole: "CLIENT",
    action: "USER_REGISTERED",
    entityType: "User",
    entityId: user.id,
    ipAddress: ip,
  });

  const session = await createUserSession({
    userId: user.id,
    email: user.email,
    role: "CLIENT",
    userAgent: req.headers.get("user-agent"),
    ipAddress: ip,
  });

  const res = NextResponse.json(
    {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      message: "Account created. Verification link logged to DEV_OUTBOX.",
    },
    { status: 201 }
  );
  attachSessionCookie(res, session.jwt, session.expiresAt);
  return res;
}
