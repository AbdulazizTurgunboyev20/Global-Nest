import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const updated = await prisma.listing.update({
      where: { id },
      data: {
        ...(body.isActive != null && { isActive: Boolean(body.isActive) }),
        ...(body.isFeatured != null && { isFeatured: Boolean(body.isFeatured) }),
      },
    });

    return NextResponse.json(updated);
  } catch (e) {
    console.error("Admin listing PATCH error:", e);
    return NextResponse.json({ error: "Failed to update listing" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    await prisma.listing.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Admin listing DELETE error:", e);
    return NextResponse.json({ error: "Failed to delete listing" }, { status: 500 });
  }
}
