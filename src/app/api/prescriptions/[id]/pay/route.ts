import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessPrescription } from "@/lib/rbac";
import { sandboxPaymentSchema } from "@/lib/validation";
import { calculatePharmacyPricing } from "@/lib/pricing";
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
  const prescription = await prisma.prescription.findUnique({
    where: { id },
    include: {
      patientClinic: { select: { ownerUserId: true } },
      items: true,
    },
  });

  if (!prescription) {
    return NextResponse.json({ error: "Prescription not found" }, { status: 404 });
  }
  if (!canAccessPrescription(session.user, prescription)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = sandboxPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment payload" }, { status: 400 });
  }

  const config = (await prisma.globalRuleConfig.findUnique({
    where: { key: "DEFAULT" },
  })) ?? {
    taxRateBps: 625,
    maxDiscountPercent: 35,
    pharmacistCommissionBps: 450,
  };

  const promoCode = parsed.data.promoCode?.trim().toUpperCase() || prescription.promoCode;
  const promoRule = promoCode
    ? await prisma.promoCopayRule.findUnique({ where: { code: promoCode } })
    : null;

  const pricing = calculatePharmacyPricing({
    items: prescription.items.map((i) => ({
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
    })),
    insuranceCoverageCents: prescription.insuranceCopayCents,
    promoRule,
    config,
  });

  const referenceCode = `PAY-SBX-${Date.now().toString(36).toUpperCase()}`;

  const [updatedRx, billingRecord] = await prisma.$transaction([
    prisma.prescription.update({
      where: { id },
      data: {
        promoCode: pricing.promoApplied ? promoCode : prescription.promoCode,
        discountCents: pricing.discountCents,
        taxCents: pricing.taxCents,
        commissionCents: pricing.commissionCents,
        totalCents: pricing.totalCents,
        paymentStatus: parsed.data.outcome,
      },
    }),
    prisma.billingRecord.create({
      data: {
        prescriptionId: id,
        branchId: prescription.branchId,
        amountCents: pricing.totalCents,
        commissionCents: pricing.commissionCents,
        status: parsed.data.outcome,
        paymentMethod: parsed.data.paymentMethod,
        referenceCode,
      },
    }),
  ]);

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: `SANDBOX_PAYMENT_${parsed.data.outcome}`,
    entityType: "Prescription",
    entityId: id,
    metadata: { referenceCode, totalCents: pricing.totalCents },
  });

  return NextResponse.json({
    prescription: updatedRx,
    billingRecord,
    pricing,
  });
}
