import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessQuote } from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const quote = await prisma.pharmacyQuote.findUnique({
    where: { id },
    include: { patientClinic: { select: { ownerUserId: true } } },
  });

  if (!quote) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }
  if (!canAccessQuote(session.user, quote)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    action?: "ACCEPT" | "DECLINE" | "PAY_SUCCEEDED" | "PAY_FAILED" | "CANCEL";
  };

  const actionMap: Record<string, string> = {
    ACCEPT: "ACCEPTED",
    DECLINE: "DECLINED",
    PAY_SUCCEEDED: "PAID",
    PAY_FAILED: "SENT",
    CANCEL: "CANCELLED",
  };

  const nextStatus = body.action ? actionMap[body.action] : undefined;
  if (!nextStatus) {
    return NextResponse.json({ error: "Invalid quote action" }, { status: 400 });
  }

  const updated = await prisma.pharmacyQuote.update({
    where: { id },
    data: { status: nextStatus },
  });

  if (body.action === "PAY_SUCCEEDED" || body.action === "PAY_FAILED") {
    await prisma.billingRecord.create({
      data: {
        quoteId: id,
        branchId: quote.branchId,
        amountCents: quote.totalCents,
        commissionCents: Math.round((quote.subtotalCents * 450) / 10_000),
        status: body.action === "PAY_SUCCEEDED" ? "SUCCEEDED" : "FAILED",
        paymentMethod: "SANDBOX_CARD",
        referenceCode: `QT-SBX-${Date.now().toString(36).toUpperCase()}`,
      },
    });
  }

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: `QUOTE_${body.action}`,
    entityType: "PharmacyQuote",
    entityId: id,
  });

  return NextResponse.json({ quote: updated });
}
