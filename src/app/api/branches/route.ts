import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const branches = await prisma.pharmacyBranch.findMany({
    where: { isActive: true },
    orderBy: { code: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
      address: true,
      city: true,
      state: true,
      zip: true,
      phone: true,
      npiNumber: true,
      dailyCapacity: true,
    },
  });

  return NextResponse.json({ branches });
}
