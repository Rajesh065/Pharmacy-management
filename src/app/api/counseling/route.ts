import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessPrescription, isElevatedRole, isStaffRole } from "@/lib/rbac";
import { counselingSchema } from "@/lib/validation";
import { logAuditEvent } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStaffRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const activities = await prisma.counselingActivity.findMany({
    where: isElevatedRole(session.user.role)
      ? {}
      : { prescription: { branchId: session.user.branchId ?? "__none__" } },
    include: {
      prescription: { select: { id: true, rxNumber: true } },
      pharmacist: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ activities });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStaffRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = counselingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const rx = await prisma.prescription.findUnique({
    where: { id: parsed.data.prescriptionId },
    include: { patientClinic: { select: { ownerUserId: true } } },
  });
  if (!rx) {
    return NextResponse.json({ error: "Prescription not found" }, { status: 404 });
  }
  if (!canAccessPrescription(session.user, rx)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const activity = await prisma.counselingActivity.create({
    data: {
      prescriptionId: parsed.data.prescriptionId,
      pharmacistId: session.user.id,
      channel: parsed.data.channel,
      durationMinutes: parsed.data.durationMinutes,
      summary: parsed.data.summary,
      followUpRequired: parsed.data.followUpRequired,
    },
  });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "COUNSELING_LOGGED",
    entityType: "CounselingActivity",
    entityId: activity.id,
  });

  return NextResponse.json({ activity }, { status: 201 });
}
