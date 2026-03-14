import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const planSchema = z.enum(["FEATURED", "BOOSTED", "PREMIUM"]);

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subs = await prisma.subscription.findMany({
    where: { userId: session.userId },
    orderBy: { endsAt: "desc" },
  });
  const active = subs.find((s) => s.endsAt > new Date());
  return NextResponse.json({ subscriptions: subs, activeSubscription: active ?? null });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = planSchema.safeParse(body.plan);
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

  const plan = parsed.data;
  const startsAt = new Date();
  const endsAt = new Date();
  if (plan === "FEATURED") endsAt.setDate(endsAt.getDate() + 7);
  else if (plan === "BOOSTED") endsAt.setDate(endsAt.getDate() + 14);
  else endsAt.setMonth(endsAt.getMonth() + 1);

  const subscription = await prisma.subscription.create({
    data: { userId: session.userId, plan, startsAt, endsAt },
  });
  return NextResponse.json(subscription);
}
