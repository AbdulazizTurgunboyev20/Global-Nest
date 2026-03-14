import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const participants = await prisma.conversationParticipant.findMany({
    where: { userId: session.userId },
    include: {
      conversation: {
        include: {
          listing: { select: { id: true, title: true, price: true, images: true } },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          participants: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
        },
      },
    },
    orderBy: { conversation: { updatedAt: "desc" } },
  });

  const conversations = participants.map((p) => {
    const conv = p.conversation;
    const other = conv.participants.find((x) => x.userId !== session.userId)?.user;
    const lastMessage = conv.messages[0];
    return {
      id: conv.id,
      listing: conv.listing,
      otherUser: other,
      lastMessage: lastMessage
        ? { body: lastMessage.body, createdAt: lastMessage.createdAt, senderId: lastMessage.senderId }
        : null,
      updatedAt: conv.updatedAt,
    };
  });

  return NextResponse.json({ conversations });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const listingId = body.listingId;
  if (!listingId) return NextResponse.json({ error: "listingId required" }, { status: 400 });

  const listing = await prisma.listing.findUnique({
    where: { id: listingId, isActive: true },
    include: { user: true },
  });
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  if (listing.userId === session.userId) {
    return NextResponse.json({ error: "Cannot start conversation on your own listing" }, { status: 400 });
  }

  const sellerId = listing.userId;
  const existing = await prisma.conversation.findFirst({
    where: {
      listingId,
      AND: [
        { participants: { some: { userId: session.userId } } },
        { participants: { some: { userId: sellerId } } },
      ],
    },
    include: {
      listing: { select: { id: true, title: true } },
      participants: { include: { user: { select: { id: true, name: true, email: true } } } },
    },
  });

  if (existing) return NextResponse.json(existing);

  const conversation = await prisma.conversation.create({
    data: {
      listingId,
      participants: {
        create: [
          { userId: session.userId },
          { userId: sellerId },
        ],
      },
    },
    include: {
      listing: { select: { id: true, title: true } },
      participants: { include: { user: { select: { id: true, name: true, email: true } } } },
    },
  });

  return NextResponse.json(conversation);
}
