import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const listingId = body.listingId;
  if (!listingId) return NextResponse.json({ error: "listingId required" }, { status: 400 });

  const parsed = reportSchema.safeParse({ reason: body.reason, details: body.details });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });

  const report = await prisma.report.create({
    data: {
      listingId,
      reporterId: session.userId,
      reason: parsed.data.reason,
      details: parsed.data.details ?? null,
    },
  });
  return NextResponse.json(report);
}
