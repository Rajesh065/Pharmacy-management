import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookie,
  getCurrentSessionUser,
  revokeSessionById,
} from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const session = await getCurrentSessionUser();
  if (session) {
    await revokeSessionById(session.sessionId);
    await logAuditEvent({
      actorId: session.user.id,
      actorRole: session.user.role,
      action: "LOGOUT",
      entityType: "Session",
      entityId: session.sessionId,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });
  }

  const res = NextResponse.json({ message: "Signed out" });
  clearSessionCookie(res);
  return res;
}
