import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { canAccessBranch, isElevatedRole, isStaffRole } from "@/lib/rbac";
import { inventoryBatchSchema } from "@/lib/validation";
import { logAuditEvent } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isStaffRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const requestedBranchId = req.nextUrl.searchParams.get("branchId");
  const whereClause = isElevatedRole(session.user.role)
    ? requestedBranchId
      ? { branchId: requestedBranchId }
      : {}
    : { branchId: session.user.branchId ?? "__none__" };

  const batches = await prisma.inventoryBatch.findMany({
    where: whereClause,
    include: {
      medication: true,
      branch: { select: { id: true, code: true, name: true } },
    },
    orderBy: { expiryDate: "asc" },
  });

  const now = Date.now();
  const enriched = batches.map((b) => {
    const daysToExpiry = Math.ceil(
      (b.expiryDate.getTime() - now) / 86_400_000
    );
    return {
      ...b,
      daysToExpiry,
      isLowStock: b.quantityOnHand <= b.reorderThreshold,
      isNearExpiry: daysToExpiry <= 30 && daysToExpiry >= 0,
      isExpired: daysToExpiry < 0 || b.status === "EXPIRED",
    };
  });

  return NextResponse.json({ batches: enriched });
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
  const parsed = inventoryBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!canAccessBranch(session.user, parsed.data.branchId)) {
    return NextResponse.json(
      { error: "Cannot add inventory to another branch" },
      { status: 403 }
    );
  }

  const batch = await prisma.inventoryBatch.create({
    data: {
      branchId: parsed.data.branchId,
      medicationId: parsed.data.medicationId,
      lotNumber: parsed.data.lotNumber,
      quantityOnHand: parsed.data.quantityOnHand,
      reorderThreshold: parsed.data.reorderThreshold,
      unitCostCents: parsed.data.unitCostCents,
      expiryDate: new Date(parsed.data.expiryDate),
      supplierName: parsed.data.supplierName,
      status: "ACTIVE",
    },
    include: { medication: true, branch: true },
  });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "INVENTORY_BATCH_RECEIVED",
    entityType: "InventoryBatch",
    entityId: batch.id,
    metadata: { lotNumber: batch.lotNumber, qty: batch.quantityOnHand },
  });

  return NextResponse.json({ batch }, { status: 201 });
}
