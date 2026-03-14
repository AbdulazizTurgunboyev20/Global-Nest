/**
 * AI service for listing generation and translation.
 * Uses OpenAI API when OPENAI_API_KEY is set; otherwise returns mock/fallback for dev.
 */

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export type GenerateListingResult = {
  title: string;
  description: string;
  category: string;
  suggestedPrice: number;
  tags: string[];
};

export async function generateListingFromPrompt(shortDescription: string): Promise<GenerateListingResult> {
  if (OPENAI_API_KEY) {
    try {
      const { OpenAI } = await import("openai");
      const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
      const res = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a marketplace listing assistant. Given a short user description, respond with a JSON object only (no markdown) containing: title (optimized, concise), description (2-4 sentences, clear), category (one of: Furniture, Electronics, Kitchen, HomeAppliances, Decorations, Other), suggestedPrice (number in USD), tags (array of 3-6 lowercase tags).`,
          },
          { role: "user", content: shortDescription },
        ],
        response_format: { type: "json_object" },
      });
      const text = res.choices[0]?.message?.content;
      if (text) {
        const parsed = JSON.parse(text) as GenerateListingResult;
        return {
          title: String(parsed.title ?? "").slice(0, 200),
          description: String(parsed.description ?? "").slice(0, 5000),
          category: mapCategoryToEnum(String(parsed.category ?? "Other")),
          suggestedPrice: Math.max(0, Number(parsed.suggestedPrice) || 0),
          tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 10).map(String) : [],
        };
      }
    } catch (e) {
      console.error("OpenAI generate listing error:", e);
    }
  }
  return mockGenerateListing(shortDescription);
}

function mapCategoryToEnum(c: string): string {
  const map: Record<string, string> = {
    furniture: "Furniture",
    electronics: "Electronics",
    kitchen: "Kitchen",
    "home appliances": "HomeAppliances",
    decorations: "Decorations",
    other: "Other",
  };
  return map[c.toLowerCase()] ?? "Other";
}

function mockGenerateListing(shortDescription: string): GenerateListingResult {
  const words = shortDescription.split(/\s+/).filter(Boolean);
  const title = words.length ? words.slice(0, 6).join(" ") : "New listing";
  return {
    title: title.slice(0, 200),
    description: shortDescription.slice(0, 500) || "No description provided.",
    category: "Other",
    suggestedPrice: 50,
    tags: ["used", "marketplace", ...words.slice(0, 3).map((w) => w.toLowerCase())],
  };
}

export type TranslateListingResult = { title: string; description: string };

export async function translateText(
  title: string,
  description: string,
  targetLanguage: string
): Promise<TranslateListingResult> {
  if (OPENAI_API_KEY) {
    try {
      const { OpenAI } = await import("openai");
      const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
      const langNames: Record<string, string> = {
        en: "English",
        uz: "Uzbek",
        ru: "Russian",
        tr: "Turkish",
        ar: "Arabic",
        es: "Spanish",
        de: "German",
        fr: "French",
      };
      const target = langNames[targetLanguage] || targetLanguage;
      const res = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `Translate the following marketplace listing into ${target}. Respond with a JSON object only: { "title": "...", "description": "..." }. Keep the same tone and format.`,
          },
          { role: "user", content: `Title: ${title}\n\nDescription: ${description}` },
        ],
        response_format: { type: "json_object" },
      });
      const text = res.choices[0]?.message?.content;
      if (text) {
        const parsed = JSON.parse(text) as TranslateListingResult;
        return {
          title: String(parsed.title ?? title).slice(0, 200),
          description: String(parsed.description ?? description).slice(0, 5000),
        };
      }
    } catch (e) {
      console.error("OpenAI translate error:", e);
    }
  }
  return { title, description };
}
