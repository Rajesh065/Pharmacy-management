import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessPrescription, isStaffRole } from "@/lib/rbac";
import { clinicalVerifySchema } from "@/lib/validation";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStaffRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const prescription = await prisma.prescription.findUnique({
    where: { id },
    include: { patientClinic: { select: { ownerUserId: true } } },
  });

  if (!prescription) {
    return NextResponse.json({ error: "Prescription not found" }, { status: 404 });
  }
  if (!canAccessPrescription(session.user, prescription)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = clinicalVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const isSevere = parsed.data.interactionStatus === "SEVERE_CONTRAINDICATION";

  const [log, updatedRx] = await prisma.$transaction([
    prisma.clinicalVerificationLog.create({
      data: {
        prescriptionId: id,
        pharmacistId: session.user.id,
        interactionStatus: parsed.data.interactionStatus,
        deaCheckPassed: parsed.data.deaCheckPassed,
        counselingProvided: parsed.data.counselingProvided,
        notes: parsed.data.notes,
      },
    }),
    prisma.prescription.update({
      where: { id },
      data: {
        interactionChecked: !isSevere,
        controlledVerified: parsed.data.deaCheckPassed,
      },
    }),
  ]);

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CLINICAL_VERIFICATION_LOGGED",
    entityType: "Prescription",
    entityId: id,
    metadata: {
      interactionStatus: parsed.data.interactionStatus,
      deaCheckPassed: parsed.data.deaCheckPassed,
    },
  });

  return NextResponse.json({ verificationLog: log, prescription: updatedRx });
}
