import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { isElevatedRole } from "@/lib/rbac";

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { user } = session;
  const rxWhere = isElevatedRole(user.role)
    ? {}
    : user.role === "MANAGER" || user.role === "PHARMACIST"
      ? { branchId: user.branchId ?? "__none__" }
      : { patientClinic: { ownerUserId: user.id } };

  const [prescriptions, quotes, batches, tickets, notifications] =
    await Promise.all([
      prisma.prescription.findMany({
        where: rxWhere,
        include: {
          branch: { select: { id: true, code: true, name: true } },
          patientClinic: { select: { id: true, name: true, type: true } },
          pharmacist: { select: { id: true, name: true } },
          items: { include: { medication: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.pharmacyQuote.findMany({
        where: rxWhere,
        include: {
          branch: { select: { id: true, code: true, name: true } },
          patientClinic: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      user.role === "CLIENT"
        ? Promise.resolve([])
        : prisma.inventoryBatch.findMany({
            where: isElevatedRole(user.role)
              ? {}
              : { branchId: user.branchId ?? "__none__" },
            include: {
              medication: true,
              branch: { select: { code: true, name: true } },
            },
            orderBy: { expiryDate: "asc" },
          }),
      prisma.supportTicket.findMany({
        where: isElevatedRole(user.role)
          ? {}
          : user.role === "MANAGER" || user.role === "PHARMACIST"
            ? { branchId: user.branchId ?? "__none__" }
            : { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
    ]);

  const now = Date.now();
  const lowStockCount = batches.filter(
    (b) => b.quantityOnHand <= b.reorderThreshold
  ).length;
  const nearExpiryCount = batches.filter((b) => {
    const days = Math.ceil((b.expiryDate.getTime() - now) / 86_400_000);
    return days <= 30 && days >= 0;
  }).length;

  const totalRevenueCents = prescriptions
    .filter((p) => p.paymentStatus === "SUCCEEDED")
    .reduce((sum, p) => sum + p.totalCents, 0);

  return NextResponse.json({
    user,
    metrics: {
      totalPrescriptions: prescriptions.length,
      pendingVerification: prescriptions.filter(
        (p) => p.stage === "PHARMACIST_VERIFY"
      ).length,
      readyForPickup: prescriptions.filter(
        (p) => p.stage === "READY_FOR_PICKUP"
      ).length,
      dispensedCount: prescriptions.filter((p) => p.stage === "DISPENSED").length,
      totalQuotes: quotes.length,
      lowStockCount,
      nearExpiryCount,
      totalRevenueCents,
      openTickets: tickets.filter(
        (t) => t.status === "OPEN" || t.status === "IN_PROGRESS"
      ).length,
    },
    prescriptions,
    quotes,
    batches,
    tickets,
    notifications,
  });
}
