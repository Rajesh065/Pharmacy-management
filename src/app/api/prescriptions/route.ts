import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessBranch, isElevatedRole, isStaffRole } from "@/lib/rbac";
import { createPrescriptionSchema } from "@/lib/validation";
import { calculatePharmacyPricing } from "@/lib/pricing";
import { logAuditEvent } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stage = req.nextUrl.searchParams.get("stage");
  const { user } = session;

  let where: Record<string, unknown> = {};
  if (isElevatedRole(user.role)) {
    where = {};
  } else if (user.role === "MANAGER" || user.role === "PHARMACIST") {
    where = { branchId: user.branchId ?? "__none__" };
  } else if (user.role === "CLIENT") {
    where = { patientClinic: { ownerUserId: user.id } };
  }

  if (stage && stage !== "ALL") {
    where = { ...where, stage };
  }

  const prescriptions = await prisma.prescription.findMany({
    where,
    include: {
      branch: { select: { id: true, code: true, name: true } },
      patientClinic: {
        select: { id: true, name: true, type: true, insurancePlan: true, ownerUserId: true },
      },
      pharmacist: { select: { id: true, name: true } },
      items: { include: { medication: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ prescriptions });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStaffRole(session.user.role)) {
    return NextResponse.json(
      { error: "Only licensed pharmacy staff can intake prescriptions" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createPrescriptionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!canAccessBranch(session.user, parsed.data.branchId)) {
    return NextResponse.json(
      { error: "Forbidden for target branch" },
      { status: 403 }
    );
  }

  const medIds = parsed.data.items.map((i) => i.medicationId);
  const meds = await prisma.medication.findMany({
    where: { id: { in: medIds } },
  });
  const medMap = new Map(meds.map((m) => [m.id, m]));

  for (const item of parsed.data.items) {
    if (!medMap.has(item.medicationId)) {
      return NextResponse.json(
        { error: `Medication ${item.medicationId} not found` },
        { status: 404 }
      );
    }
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

  const lineItemsForCalc = parsed.data.items.map((item) => {
    const med = medMap.get(item.medicationId)!;
    return {
      quantity: item.quantity,
      unitPriceCents: med.unitPriceCents,
    };
  });

  const pricing = calculatePharmacyPricing({
    items: lineItemsForCalc,
    insuranceCoverageCents: parsed.data.insuranceCopayCents,
    promoRule,
    config,
  });

  const rxNumber = `RX-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const prescription = await prisma.prescription.create({
    data: {
      rxNumber,
      branchId: parsed.data.branchId,
      patientClinicId: parsed.data.patientClinicId,
      prescriberName: parsed.data.prescriberName,
      prescriberNpi: parsed.data.prescriberNpi,
      pharmacistId: session.user.id,
      stage: "RECEIVED",
      priority: parsed.data.priority,
      notes: parsed.data.notes ?? null,
      promoCode: pricing.promoApplied ? parsed.data.promoCode?.toUpperCase() : null,
      subtotalCents: pricing.subtotalCents,
      insuranceCopayCents: pricing.insuranceCoverageCents,
      discountCents: pricing.discountCents,
      taxCents: pricing.taxCents,
      commissionCents: pricing.commissionCents,
      totalCents: pricing.totalCents,
      items: {
        create: parsed.data.items.map((item) => {
          const med = medMap.get(item.medicationId)!;
          return {
            medicationId: med.id,
            batchId: item.batchId ?? null,
            quantity: item.quantity,
            daysSupply: item.daysSupply,
            sigInstructions: item.sigInstructions,
            unitPriceCents: med.unitPriceCents,
            lineTotalCents: item.quantity * med.unitPriceCents,
          };
        }),
      },
      stageEvents: {
        create: {
          fromStage: null,
          toStage: "RECEIVED",
          actorId: session.user.id,
          actorRole: session.user.role,
          note: "Prescription intake created",
        },
      },
    },
    include: {
      items: { include: { medication: true } },
      branch: true,
      patientClinic: true,
    },
  });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "PRESCRIPTION_CREATED",
    entityType: "Prescription",
    entityId: prescription.id,
    metadata: { rxNumber: prescription.rxNumber },
  });

  return NextResponse.json({ prescription }, { status: 201 });
}
