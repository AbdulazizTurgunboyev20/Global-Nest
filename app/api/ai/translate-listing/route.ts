import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { translateText } from "@/lib/ai";
import { LANGUAGE_CODES } from "@/lib/languages";
import { z } from "zod";

const langEnum = z.enum(["en", "uz", "ru", "tr", "ar", "es", "de", "fr"]);
const bodySchema = z.object({
  listingId: z.string().min(1),
  languages: z.array(langEnum).optional(),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const { listingId, languages: requestedLanguages } = parsed.data;

    const listing = await prisma.listing.findFirst({
      where: { id: listingId, userId: session.userId },
    });
    if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });

    const languages = requestedLanguages?.length
      ? requestedLanguages
      : LANGUAGE_CODES.filter((c) => c !== "en");

    const results: { language: string; title: string; description: string }[] = [];

    for (const lang of languages) {
      const existing = await prisma.listingTranslation.findUnique({
        where: { listingId_language: { listingId, language: lang } },
      });
      if (existing) {
        results.push({ language: lang, title: existing.title, description: existing.description });
        continue;
      }
      const { title, description } = await translateText(
        listing.title,
        listing.description,
        lang
      );
      await prisma.listingTranslation.upsert({
        where: { listingId_language: { listingId, language: lang } },
        create: { listingId, language: lang, title, description },
        update: { title, description },
      });
      results.push({ language: lang, title, description });
    }

    return NextResponse.json({ translations: results });
  } catch (e) {
    console.error("Translate listing error:", e);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
