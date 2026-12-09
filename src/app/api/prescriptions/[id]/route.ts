import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessPrescription } from "@/lib/rbac";

export async function GET(
  _req: NextRequest,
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
      branch: true,
      patientClinic: true,
      pharmacist: { select: { id: true, name: true, licenseNumber: true } },
      items: {
        include: {
          medication: true,
          batch: true,
        },
      },
      stageEvents: {
        include: { actor: { select: { id: true, name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
      verificationLogs: {
        include: { pharmacist: { select: { id: true, name: true, licenseNumber: true } } },
        orderBy: { createdAt: "desc" },
      },
      counselingLogs: {
        include: { pharmacist: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
      milestones: { orderBy: { createdAt: "asc" } },
      quotes: { include: { items: true } },
      billingRecords: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!prescription) {
    return NextResponse.json({ error: "Prescription not found" }, { status: 404 });
  }

  if (!canAccessPrescription(session.user, prescription)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ prescription });
}
