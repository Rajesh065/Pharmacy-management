import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { isElevatedRole } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const schedule = req.nextUrl.searchParams.get("schedule")?.trim();

  const medications = await prisma.medication.findMany({
    where: {
      isActive: true,
      ...(schedule && schedule !== "ALL" ? { deaSchedule: schedule } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { genericName: { contains: q } },
              { ndc: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ medications });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isElevatedRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.ndc || !body.name || !body.genericName || !body.unitPriceCents) {
    return NextResponse.json(
      { error: "Missing required medication fields" },
      { status: 400 }
    );
  }

  const medication = await prisma.medication.create({
    data: {
      ndc: String(body.ndc),
      name: String(body.name),
      genericName: String(body.genericName),
      dosageForm: String(body.dosageForm || "Tablet"),
      strength: String(body.strength || "Standard"),
      manufacturer: String(body.manufacturer || "Generic"),
      deaSchedule: String(body.deaSchedule || "NONE"),
      unitPriceCents: Number(body.unitPriceCents),
      requiresRefrigeration: Boolean(body.requiresRefrigeration),
      interactionNotes: body.interactionNotes ? String(body.interactionNotes) : null,
    },
  });

  return NextResponse.json({ medication }, { status: 201 });
}
