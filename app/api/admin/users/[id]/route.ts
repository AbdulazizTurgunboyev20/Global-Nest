import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  if (id === session.userId) return NextResponse.json({ error: "Cannot ban yourself" }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const banned = body.banned === true;

  const user = await prisma.user.update({
    where: { id },
    data: { bannedAt: banned ? new Date() : null },
  });
  await prisma.session.deleteMany({ where: { userId: id } });
  return NextResponse.json(user);
}
