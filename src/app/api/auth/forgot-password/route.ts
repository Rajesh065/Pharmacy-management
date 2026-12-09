import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validation";
import { generateSecureToken, hashToken } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchEmailOrOutbox } from "@/lib/outbox";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
  const rl = checkRateLimit(`forgot:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many password reset requests" },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (user) {
    const rawToken = generateSecureToken(24);
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        email: user.email,
        tokenHash: hashToken(rawToken),
        type: "PASSWORD_RESET",
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    await dispatchEmailOrOutbox({
      toEmail: user.email,
      subject: "VeridianRx Password Reset Request",
      body: `Reset your password at: ${baseUrl}/reset-password?token=${rawToken}`,
      type: "PASSWORD_RESET",
      tokenPreview: rawToken,
    });

    await logAuditEvent({
      actorId: user.id,
      actorRole: user.role,
      action: "PASSWORD_RESET_REQUESTED",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });
  }

  return NextResponse.json({
    message:
      "If an account exists for that email, a reset link has been dispatched.",
  });
}
