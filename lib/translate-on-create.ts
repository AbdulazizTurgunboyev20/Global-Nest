import { prisma } from "./prisma";
import { translateText } from "./ai";
import { LANGUAGE_CODES } from "./languages";

const DEFAULT_LANGUAGE = "en";

/** Call after listing create to generate translations (fire-and-forget). */
export async function generateTranslationsForListing(listingId: string): Promise<void> {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) return;

  const languages = LANGUAGE_CODES.filter((c) => c !== DEFAULT_LANGUAGE);

  for (const lang of languages) {
    try {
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
    } catch (e) {
      console.error(`Translation failed for ${listingId} ${lang}:`, e);
    }
  }
}
