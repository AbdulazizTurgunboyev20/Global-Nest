import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const status = body.status;
  if (!status || !["Pending", "Reviewed", "Resolved", "Dismissed"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updated = await prisma.report.update({
    where: { id },
    data: {
      status: status as "Pending" | "Reviewed" | "Resolved" | "Dismissed",
      reviewedBy: session.userId,
      reviewedAt: new Date(),
    },
  });
  return NextResponse.json(updated);
}
