import { NextResponse } from "next/server";
import { recordContactClick } from "@/lib/analytics";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await recordContactClick(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Contact click error:", e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
