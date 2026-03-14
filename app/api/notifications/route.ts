import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get("unreadOnly") === "true";
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "50", 10), 100);

  const where = { userId: session.userId };
  if (unreadOnly) (where as { readAt: null }).readAt = null;

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  const unreadCount = await prisma.notification.count({
    where: { userId: session.userId, readAt: null },
  });

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const { readAt } = body;
  const id = body.id;

  if (id) {
    await prisma.notification.updateMany({
      where: { id, userId: session.userId },
      data: { readAt: readAt !== false ? new Date() : null },
    });
  } else {
    await prisma.notification.updateMany({
      where: { userId: session.userId },
      data: { readAt: new Date() },
    });
  }
  return NextResponse.json({ ok: true });
}
