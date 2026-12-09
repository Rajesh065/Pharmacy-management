import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth";
import { isElevatedRole } from "@/lib/rbac";
import { supportTicketSchema } from "@/lib/validation";
import { logAuditEvent } from "@/lib/audit";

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
    where = {
      OR: [
        { branchId: user.branchId ?? "__none__" },
        { userId: user.id },
      ],
    };
  } else {
    where = { userId: user.id };
  }

  const tickets = await prisma.supportTicket.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true, role: true } },
      branch: { select: { id: true, code: true, name: true } },
      assignedTo: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tickets });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = supportTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ticketNumber = `TKT-2026-${Math.floor(100 + Math.random() * 900)}`;
  const ticket = await prisma.supportTicket.create({
    data: {
      ticketNumber,
      userId: session.user.id,
      branchId: parsed.data.branchId ?? session.user.branchId ?? null,
      subject: parsed.data.subject,
      description: parsed.data.description,
      category: parsed.data.category,
      priority: parsed.data.priority,
      status: "OPEN",
    },
  });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "SUPPORT_TICKET_CREATED",
    entityType: "SupportTicket",
    entityId: ticket.id,
  });

  return NextResponse.json({ ticket }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isElevatedRole(session.user.role) && session.user.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    id?: string;
    status?: string;
    resolutionNote?: string;
  };
  if (!body.id || !body.status) {
    return NextResponse.json(
      { error: "id and status are required" },
      { status: 400 }
    );
  }

  const ticket = await prisma.supportTicket.update({
    where: { id: body.id },
    data: {
      status: body.status,
      resolutionNote: body.resolutionNote ?? undefined,
      assignedToId: session.user.id,
    },
  });

  return NextResponse.json({ ticket });
}
