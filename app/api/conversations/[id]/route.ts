import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const participant = await prisma.conversationParticipant.findFirst({
    where: { conversationId: id, userId: session.userId },
    include: {
      conversation: {
        include: {
          listing: { select: { id: true, title: true, price: true, images: true } },
          participants: { include: { user: { select: { id: true, name: true, email: true } } } },
        },
      },
    },
  });

  if (!participant) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });

  const conv = participant.conversation;
  const otherUser = conv.participants.find((p) => p.userId !== session.userId)?.user;
  return NextResponse.json({
    id: conv.id,
    listing: conv.listing,
    otherUser,
  });
}
