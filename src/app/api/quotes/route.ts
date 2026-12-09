import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessBranch, isElevatedRole, isStaffRole } from "@/lib/rbac";
import { createQuoteSchema } from "@/lib/validation";
import { calculatePharmacyPricing } from "@/lib/pricing";
import { logAuditEvent } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { user } = session;
  let where: Record<string, unknown> = {};
  if (isElevatedRole(user.role)) {
    where = {};
  } else if (user.role === "MANAGER" || user.role === "PHARMACIST") {
    where = { branchId: user.branchId ?? "__none__" };
  } else {
    where = { patientClinic: { ownerUserId: user.id } };
  }

  const quotes = await prisma.pharmacyQuote.findMany({
    where,
    include: {
      branch: { select: { id: true, code: true, name: true } },
      patientClinic: { select: { id: true, name: true, type: true, ownerUserId: true } },
      createdBy: { select: { id: true, name: true } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ quotes });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStaffRole(session.user.role)) {
    return NextResponse.json(
      { error: "Only pharmacy staff can build quotes" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!canAccessBranch(session.user, parsed.data.branchId)) {
    return NextResponse.json({ error: "Forbidden for target branch" }, { status: 403 });
  }

  const config = (await prisma.globalRuleConfig.findUnique({
    where: { key: "DEFAULT" },
  })) ?? {
    taxRateBps: 625,
    maxDiscountPercent: 35,
    pharmacistCommissionBps: 450,
  };

  const promoRule = parsed.data.promoCode
    ? await prisma.promoCopayRule.findUnique({
        where: { code: parsed.data.promoCode.toUpperCase() },
      })
    : null;

  const pricing = calculatePharmacyPricing({
    items: parsed.data.items.map((i) => ({
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
    })),
    insuranceCoverageCents: parsed.data.insuranceCoverageCents,
    promoRule,
    config,
  });

  const quoteNumber = `QT-2026-${Math.floor(100 + Math.random() * 900)}`;

  const quote = await prisma.pharmacyQuote.create({
    data: {
      quoteNumber,
      branchId: parsed.data.branchId,
      patientClinicId: parsed.data.patientClinicId,
      createdById: session.user.id,
      prescriptionId: parsed.data.prescriptionId ?? null,
      status: "SENT",
      promoCode: pricing.promoApplied ? parsed.data.promoCode?.toUpperCase() : null,
      subtotalCents: pricing.subtotalCents,
      insuranceCoverageCents: pricing.insuranceCoverageCents,
      discountCents: pricing.discountCents,
      taxCents: pricing.taxCents,
      totalCents: pricing.totalCents,
      validUntil: new Date(Date.now() + 14 * 86_400_000),
      notes: parsed.data.notes ?? null,
      items: {
        create: parsed.data.items.map((i) => ({
          medicationId: i.medicationId ?? null,
          description: i.description,
          quantity: i.quantity,
          unitPriceCents: i.unitPriceCents,
          lineTotalCents: i.quantity * i.unitPriceCents,
        })),
      },
    },
    include: { items: true, branch: true, patientClinic: true },
  });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "QUOTE_CREATED",
    entityType: "PharmacyQuote",
    entityId: quote.id,
    metadata: { quoteNumber: quote.quoteNumber, totalCents: quote.totalCents },
  });

  return NextResponse.json({ quote }, { status: 201 });
}
