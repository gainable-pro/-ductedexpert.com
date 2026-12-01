import crypto from "crypto";
import OpenAI from "openai";
import { Locale } from "./i18n";
import { readTranslationJson, writeTranslationJson } from "./translation-storage-client";

// Layer 1: In-memory global cache across warm server requests
const globalCache = global as unknown as { __translationCache?: Map<string, string> };
if (!globalCache.__translationCache) {
    globalCache.__translationCache = new Map<string, string>();
}
const translationCache = globalCache.__translationCache;

export const LOCALE_NAMES: Record<Locale, string> = {
    en: "English",
    de: "German",
    fi: "Finnish",
    es: "Spanish",
    it: "Italian",
    ar: "Modern Standard Arabic (العربية الفصحى)",
};

interface StoredSnippet {
    v: 1;
    locale: Locale;
    text: string;
}

function buildSnippetHash(targetLocale: Locale, context: string, text: string): string {
    return crypto
        .createHash("sha256")
        .update(`${targetLocale}:${context}:${text}`)
        .digest("hex");
}

/**
 * Translate dynamic text (expert descriptions, titles) into the visitor's active locale.
 * Layer 1: In-memory Map (0ms)
 * Layer 2: Persistent Supabase Storage `translations-store/snippets/{locale}/{sha256}.json`
 *          (survives serverless cold starts; auto-invalidates if the source text changes!)
 * Layer 3: OpenAI gpt-4o-mini -> saved permanently to Layer 2 + Layer 1.
 */
export async function translateText(
    text: string | null | undefined,
    targetLocale: Locale,
    context: "expert_description" | "article_content" | "title" = "expert_description"
): Promise<string> {
    if (!text || !text.trim()) return "";

    const hash = buildSnippetHash(targetLocale, context, text);
    if (translationCache.has(hash)) {
        return translationCache.get(hash)!;
    }

    const storagePath = `snippets/${targetLocale}/${hash}.json`;

    // Check persistent per-language snippet store first (0 OpenAI calls!)
    const stored = await readTranslationJson<StoredSnippet>(storagePath, { revalidate: 86400 });
    if (stored && typeof stored.text === "string" && stored.text.trim()) {
        translationCache.set(hash, stored.text);
        return stored.text;
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        return text;
    }

    try {
        const openai = new OpenAI({ apiKey });
        const targetLanguage = LOCALE_NAMES[targetLocale] || "English";

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            temperature: 0.1,
            messages: [
                {
                    role: "system",
                    content: `You are an elite multilingual translator specializing in HVAC (heating, ventilation, ducted air conditioning, heat pumps) and engineering.
Translate the text into natural, professional ${targetLanguage}.
Keep all company names (like "Air G Énergie", "Daikin", "Mitsubishi", etc.), cities (like "Miramas"), phone numbers, and numbers intact.
Maintain paragraph breaks and bullet points.
Output ONLY the translated text, without commentary, markdown code blocks, or greetings.`,
                },
                {
                    role: "user",
                    content: text,
                },
            ],
            max_tokens: 1600,
        });

        const translated = response.choices[0]?.message?.content?.trim();
        if (translated) {
            translationCache.set(hash, translated);
            // Persist permanently by language so this text never needs OpenAI again
            writeTranslationJson(storagePath, {
                v: 1,
                locale: targetLocale,
                text: translated,
            } satisfies StoredSnippet).catch(() => {});
            return translated;
        }
        return text;
    } catch (error) {
        console.error("translateText error:", error);
        return text;
    }
}
