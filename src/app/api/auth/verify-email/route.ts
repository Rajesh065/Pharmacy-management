import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/crypto";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: NextRequest) {
  let body: { token?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!body.token || body.token.length < 16) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash: hashToken(body.token) },
  });

  if (
    !record ||
    record.type !== "EMAIL_VERIFY" ||
    record.usedAt ||
    record.expiresAt < new Date()
  ) {
    return NextResponse.json(
      { error: "Verification token is invalid or expired" },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { emailVerified: true },
    }),
    prisma.verificationToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);

  await logAuditEvent({
    actorId: record.userId,
    action: "EMAIL_VERIFIED",
    entityType: "User",
    entityId: record.userId,
  });

  return NextResponse.json({ message: "Email verified successfully" });
}
