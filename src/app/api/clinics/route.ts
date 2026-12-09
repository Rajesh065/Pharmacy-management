import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { isElevatedRole } from "@/lib/rbac";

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
    where = { ownerUserId: user.id };
  }

  const clinics = await prisma.partnerClinic.findMany({
    where,
    include: {
      branch: { select: { id: true, code: true, name: true } },
      savedBy: { where: { userId: user.id } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ clinics });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { clinicId?: string; notes?: string };
  if (!body.clinicId) {
    return NextResponse.json({ error: "clinicId is required" }, { status: 400 });
  }

  const existing = await prisma.savedClinic.findUnique({
    where: {
      userId_clinicId: { userId: session.user.id, clinicId: body.clinicId },
    },
  });

  if (existing) {
    await prisma.savedClinic.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }

  await prisma.savedClinic.create({
    data: {
      userId: session.user.id,
      clinicId: body.clinicId,
      notes: body.notes ?? null,
    },
  });

  return NextResponse.json({ saved: true });
}
