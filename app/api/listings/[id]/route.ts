import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getListingImageUrls } from "@/lib/utils";
import { recordListingView } from "@/lib/analytics";
import { updateListingSchema } from "@/lib/validations";
import type { Category } from "@prisma/client";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id, isActive: true },
      include: {
        user: { select: { id: true, name: true, email: true } },
        imagesList: { orderBy: { order: "asc" } },
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    const imageUrls = getListingImageUrls(listing);
    recordListingView(id).catch((e) => console.error("Analytics view error:", e));
    const analytics = await prisma.listingAnalytics.findUnique({
      where: { listingId: id },
    });
    return NextResponse.json({
      ...listing,
      imageUrls,
      viewCount: analytics?.viewCount ?? 0,
      contactClicks: analytics?.contactClicks ?? 0,
    });
  } catch (e) {
    console.error("Listing GET error:", e);
    return NextResponse.json({ error: "Failed to fetch listing" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({ where: { id }, include: { imagesList: true } });
    if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    if (listing.userId !== session.userId && !session.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updateListingSchema.safeParse({
      ...body,
      price: body.price != null ? Number(body.price) : undefined,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? "Validation failed" },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const updatePayload: Parameters<typeof prisma.listing.update>[0]["data"] = {
      ...(data.title != null && { title: data.title }),
      ...(data.description != null && { description: data.description }),
      ...(data.price != null && { price: data.price }),
      ...(data.category != null && { category: data.category as Category }),
      ...(data.country != null && { country: data.country }),
      ...(data.city != null && { city: data.city }),
      ...(data.latitude != null && { latitude: data.latitude }),
      ...(data.longitude != null && { longitude: data.longitude }),
      ...(data.tags != null && { tags: data.tags.length ? JSON.stringify(data.tags) : null }),
      ...(data.images != null && { images: JSON.stringify(data.images) }),
      ...(session.isAdmin && data.isFeatured != null && { isFeatured: data.isFeatured }),
    };

    const updated = await prisma.listing.update({
      where: { id },
      data: updatePayload,
    });

    if (data.images != null && Array.isArray(data.images)) {
      await prisma.listingImage.deleteMany({ where: { listingId: id } });
      if (data.images.length > 0) {
        await prisma.listingImage.createMany({
          data: data.images.map((url, order) => ({ listingId: id, url, order })),
        });
      }
    }

    return NextResponse.json(updated);
  } catch (e) {
    console.error("Listing PATCH error:", e);
    return NextResponse.json({ error: "Failed to update listing" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    if (listing.userId !== session.userId && !session.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.listing.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Listing DELETE error:", e);
    return NextResponse.json({ error: "Failed to delete listing" }, { status: 500 });
  }
}
