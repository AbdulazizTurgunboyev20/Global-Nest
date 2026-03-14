import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: session.userId },
      include: {
        listing: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const listings = favorites.map((f) => f.listing).filter((l) => l.isActive);
    return NextResponse.json({ listings });
  } catch (e) {
    console.error("Favorites GET error:", e);
    return NextResponse.json({ error: "Failed to fetch favorites" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { listingId } = body;
    if (!listingId) {
      return NextResponse.json({ error: "listingId required" }, { status: 400 });
    }

    await prisma.favorite.upsert({
      where: {
        userId_listingId: { userId: session.userId, listingId },
      },
      create: { userId: session.userId, listingId },
      update: {},
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Favorites POST error:", e);
    return NextResponse.json({ error: "Failed to add favorite" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get("listingId");
    if (!listingId) {
      return NextResponse.json({ error: "listingId required" }, { status: 400 });
    }

    await prisma.favorite.deleteMany({
      where: { userId: session.userId, listingId },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Favorites DELETE error:", e);
    return NextResponse.json({ error: "Failed to remove favorite" }, { status: 500 });
  }
}
