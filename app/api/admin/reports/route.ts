import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const reports = await prisma.report.findMany({
    include: {
      listing: { select: { id: true, title: true, userId: true } },
      reporter: { select: { id: true, email: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reports });
}
