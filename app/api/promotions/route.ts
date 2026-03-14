import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bodySchema = z.object({
  listingId: z.string(),
  plan: z.enum(["FEATURED", "BOOSTED", "PREMIUM"]),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const listing = await prisma.listing.findFirst({
    where: { id: parsed.data.listingId, userId: session.userId },
  });
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });

  const startsAt = new Date();
  const endsAt = new Date();
  if (parsed.data.plan === "FEATURED") endsAt.setDate(endsAt.getDate() + 7);
  else if (parsed.data.plan === "BOOSTED") endsAt.setDate(endsAt.getDate() + 14);
  else endsAt.setMonth(endsAt.getMonth() + 1);

  const promotion = await prisma.promotion.create({
    data: {
      listingId: parsed.data.listingId,
      plan: parsed.data.plan,
      startsAt,
      endsAt,
    },
  });

  if (parsed.data.plan === "FEATURED" || parsed.data.plan === "BOOSTED") {
    await prisma.listing.update({
      where: { id: listing.id },
      data: { isFeatured: true },
    });
  }

  return NextResponse.json(promotion);
}
