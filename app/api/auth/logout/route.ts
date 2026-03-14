import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { deleteSession } from "@/lib/auth";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("globalnest_session")?.value;
    if (token) {
      await prisma.session.deleteMany({ where: { token } });
    }
    await deleteSession();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Logout error:", e);
    return NextResponse.json({ error: "Logout failed" }, { status: 500 });
  }
}
