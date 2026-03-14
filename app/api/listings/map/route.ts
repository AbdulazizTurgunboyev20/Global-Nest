import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** GET /api/listings/map?minLat=&maxLat=&minLng=&maxLng= - list listings with coordinates for map bounds */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const minLat = searchParams.get("minLat");
    const maxLat = searchParams.get("maxLat");
    const minLng = searchParams.get("minLng");
    const maxLng = searchParams.get("maxLng");

    const where: { isActive: boolean; latitude?: unknown; longitude?: unknown } = {
      isActive: true,
    };
    if (
      minLat != null &&
      maxLat != null &&
      minLng != null &&
      maxLng != null &&
      !["", "undefined", "null"].includes(minLat)
    ) {
      const minLatN = parseFloat(minLat);
      const maxLatN = parseFloat(maxLat);
      const minLngN = parseFloat(minLng);
      const maxLngN = parseFloat(maxLng);
      if (!Number.isNaN(minLatN) && !Number.isNaN(maxLatN) && !Number.isNaN(minLngN) && !Number.isNaN(maxLngN)) {
        where.latitude = { gte: minLatN, lte: maxLatN };
        where.longitude = { gte: minLngN, lte: maxLngN };
      }
    } else {
      where.latitude = { not: null };
      where.longitude = { not: null };
    }

    const listings = await prisma.listing.findMany({
      where,
      select: {
        id: true,
        title: true,
        price: true,
        city: true,
        country: true,
        latitude: true,
        longitude: true,
      },
      take: 500,
    });

    const withCoords = listings.filter(
      (l) => l.latitude != null && l.longitude != null
    ) as (typeof listings)[0] & { latitude: number; longitude: number };

    return NextResponse.json({ listings: withCoords });
  } catch (e) {
    console.error("Listings map GET error:", e);
    return NextResponse.json({ error: "Failed to fetch map listings" }, { status: 500 });
  }
}
