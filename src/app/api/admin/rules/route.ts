import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { isElevatedRole } from "@/lib/rbac";
import { globalRulesSchema } from "@/lib/validation";
import { logAuditEvent } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isElevatedRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [config, promoRules, auditLogs, devOutbox, billingRecords, users] =
    await Promise.all([
      prisma.globalRuleConfig.findUnique({ where: { key: "DEFAULT" } }),
      prisma.promoCopayRule.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.auditLog.findMany({
        include: { actor: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 40,
      }),
      prisma.devOutbox.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
      prisma.billingRecord.findMany({
        include: { branch: { select: { code: true, name: true } } },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          branchId: true,
          licenseNumber: true,
          emailVerified: true,
          active: true,
        },
        orderBy: { createdAt: "asc" },
      }),
    ]);

  return NextResponse.json({
    config,
    promoRules,
    auditLogs,
    devOutbox,
    billingRecords,
    users,
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "OWNER" && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = globalRulesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const updated = await prisma.globalRuleConfig.upsert({
    where: { key: "DEFAULT" },
    update: {
      taxRateBps: parsed.data.taxRateBps,
      maxDiscountPercent: parsed.data.maxDiscountPercent,
      pharmacistCommissionBps: parsed.data.pharmacistCommissionBps,
      controlledSubstanceDualVerify: parsed.data.controlledSubstanceDualVerify,
      updatedById: session.user.id,
    },
    create: {
      key: "DEFAULT",
      ...parsed.data,
      updatedById: session.user.id,
    },
  });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "GLOBAL_RULES_UPDATED",
    entityType: "GlobalRuleConfig",
    entityId: updated.id,
    metadata: parsed.data,
  });

  return NextResponse.json({ config: updated });
}
