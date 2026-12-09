import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessPrescription } from "@/lib/rbac";
import { advanceStageSchema } from "@/lib/validation";
import { validateStageTransition, type RxStage } from "@/lib/workflow";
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
      items: { include: { medication: true } },
    },
  });

  if (!prescription) {
    return NextResponse.json({ error: "Prescription not found" }, { status: 404 });
  }

  if (!canAccessPrescription(session.user, prescription)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = advanceStageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid stage transition payload" },
      { status: 400 }
    );
  }

  const hasControlledSubstance = prescription.items.some(
    (item) => item.medication.deaSchedule !== "NONE"
  );

  const check = validateStageTransition({
    fromStage: prescription.stage as RxStage,
    toStage: parsed.data.toStage,
    actorRole: session.user.role,
    interactionChecked: prescription.interactionChecked,
    controlledVerified: prescription.controlledVerified,
    hasControlledSubstance,
  });

  if (!check.valid) {
    return NextResponse.json({ error: check.reason }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const rx = await tx.prescription.update({
      where: { id },
      data: { stage: parsed.data.toStage },
    });

    await tx.prescriptionStageEvent.create({
      data: {
        prescriptionId: id,
        fromStage: prescription.stage,
        toStage: parsed.data.toStage,
        actorId: session.user.id,
        actorRole: session.user.role,
        note: parsed.data.note ?? null,
      },
    });

    return rx;
  });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "PRESCRIPTION_STAGE_CHANGED",
    entityType: "Prescription",
    entityId: id,
    metadata: { from: prescription.stage, to: parsed.data.toStage },
  });

  return NextResponse.json({ prescription: updated });
}
