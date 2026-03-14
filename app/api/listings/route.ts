import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { listingFiltersSchema, createListingSchema } from "@/lib/validations";
import { generateTranslationsForListing } from "@/lib/translate-on-create";
import type { Category } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = listingFiltersSchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      country: searchParams.get("country") ?? undefined,
      city: searchParams.get("city") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      minPrice: searchParams.get("minPrice") ?? undefined,
      maxPrice: searchParams.get("maxPrice") ?? undefined,
      keyword: searchParams.get("keyword") ?? undefined,
      language: searchParams.get("language") ?? undefined,
      featured: searchParams.get("featured") ?? undefined,
      latest: searchParams.get("latest") ?? undefined,
    });
    const filters = parsed.success ? parsed.data : { page: 1, limit: 20 };

    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const where: {
      isActive: boolean;
      country?: string;
      city?: { contains: string; mode?: "insensitive" };
      category?: Category;
      price?: { gte?: number; lte?: number };
      isFeatured?: boolean;
      OR?: { title?: { contains: string; mode: "insensitive" }; description?: { contains: string; mode: "insensitive" } }[];
    } = { isActive: true };

    if (filters.country) where.country = filters.country;
    if (filters.city) where.city = { contains: filters.city, mode: "insensitive" as const };
    if (filters.category) where.category = filters.category as Category;
    if (filters.minPrice != null) where.price = { ...where.price, gte: filters.minPrice };
    if (filters.maxPrice != null) where.price = { ...where.price, lte: filters.maxPrice };
    if (filters.featured === "true") where.isFeatured = true;
    if (filters.keyword?.trim()) {
      const kw = filters.keyword.trim();
      where.OR = [
        { title: { contains: kw, mode: "insensitive" } },
        { description: { contains: kw, mode: "insensitive" } },
      ];
    }

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        orderBy:
          filters.latest === "true"
            ? { createdAt: "desc" as const }
            : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }],
        take: limit,
        skip,
        include: {
          user: { select: { id: true, name: true, email: true } },
          translations: filters.language ? { where: { language: filters.language } } : false,
        },
      }),
      prisma.listing.count({ where }),
    ]);

    const listingsWithTranslation = listings.map((l) => {
      const row = l as { translations?: { title: string; description: string }[] };
      const t = row.translations?.[0];
      if (t) return { ...l, title: t.title, description: t.description, translations: undefined };
      const { translations: _, ...rest } = row;
      return rest;
    });

    return NextResponse.json({
      listings: listingsWithTranslation,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (e) {
    console.error("Listings GET error:", e);
    return NextResponse.json({ error: "Failed to fetch listings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createListingSchema.safeParse({
      ...body,
      price: body.price != null ? Number(body.price) : undefined,
    });
    if (!parsed.success) {
      const msg = parsed.error.errors[0]?.message ?? "Validation failed";
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    const data = parsed.data;

    const listing = await prisma.listing.create({
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        category: data.category as Category,
        country: data.country,
        city: data.city,
        latitude: data.latitude ?? undefined,
        longitude: data.longitude ?? undefined,
        tags: data.tags?.length ? JSON.stringify(data.tags) : null,
        images: JSON.stringify(data.images ?? []),
        isFeatured: session.isAdmin ? Boolean(data.isFeatured) : false,
        userId: session.userId,
      },
    });

    if ((data.images ?? []).length > 0) {
      await prisma.listingImage.createMany({
        data: (data.images ?? []).map((url, order) => ({
          listingId: listing.id,
          url,
          order,
        })),
      });
    }

    generateTranslationsForListing(listing.id).catch((e) =>
      console.error("Background translation error:", e)
    );

    return NextResponse.json(listing);
  } catch (e) {
    console.error("Listing POST error:", e);
    return NextResponse.json({ error: "Failed to create listing" }, { status: 500 });
  }
}
