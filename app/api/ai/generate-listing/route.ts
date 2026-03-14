import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generateListingFromPrompt } from "@/lib/ai";
import { z } from "zod";

const bodySchema = z.object({
  shortDescription: z.string().min(1, "Description required").max(2000),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    const result = await generateListingFromPrompt(parsed.data.shortDescription);
    return NextResponse.json(result);
  } catch (e) {
    console.error("AI generate-listing error:", e);
    return NextResponse.json({ error: "Failed to generate listing" }, { status: 500 });
  }
}
