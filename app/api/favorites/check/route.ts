import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ favorited: false });
  }

  const { searchParams } = new URL(request.url);
  const listingId = searchParams.get("listingId");
  if (!listingId) {
    return NextResponse.json({ error: "listingId required" }, { status: 400 });
  }

  const fav = await prisma.favorite.findUnique({
    where: { userId_listingId: { userId: session.userId, listingId } },
  });

  return NextResponse.json({ favorited: !!fav });
}
