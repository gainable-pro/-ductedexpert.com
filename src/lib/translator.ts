import crypto from "crypto";
import OpenAI from "openai";
import { Locale } from "./i18n";
import { readTranslationJson, writeTranslationJson } from "./translation-storage-client";

// Layer 1: In-memory global cache across warm server requests
const globalCache = global as unknown as {
    __translationCache?: Map<string, string>;
    __openAiQuotaBlockedUntil?: number;
};
if (!globalCache.__translationCache) {
    globalCache.__translationCache = new Map<string, string>();
}
const translationCache = globalCache.__translationCache;

async function translateViaFastFallback(text: string, targetLocale: Locale): Promise<string | null> {
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
            targetLocale
        )}&dt=t&q=${encodeURIComponent(text)}`;
        const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
        if (!res.ok) return null;
        const json = await res.json();
        if (!Array.isArray(json?.[0])) return null;
        const joined = json[0]
            .map((seg: unknown) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
            .join("")
            .trim();
        return joined || null;
    } catch {
        return null;
    }
}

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
    const now = Date.now();
    const openAiAvailable = Boolean(apiKey) && (!globalCache.__openAiQuotaBlockedUntil || now > globalCache.__openAiQuotaBlockedUntil);

    if (openAiAvailable) {
        try {
            const openai = new OpenAI({ apiKey, maxRetries: 0, timeout: 4500 });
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
                writeTranslationJson(storagePath, {
                    v: 1,
                    locale: targetLocale,
                    text: translated,
                } satisfies StoredSnippet).catch(() => {});
                return translated;
            }
        } catch (error: any) {
            if (error?.status === 429 || /insufficient_quota|credit_balance_exhausted/i.test(String(error?.message || ""))) {
                // Circuit-breaker for 30 min so pages never lag waiting on an exhausted OpenAI balance
                globalCache.__openAiQuotaBlockedUntil = Date.now() + 30 * 60 * 1000;
            }
            console.warn("translateText OpenAI fallback:", error?.status || error?.message);
        }
    }

    // Fast fallback translator + permanent persistence into `translations-store`
    const fallbackTranslated = await translateViaFastFallback(text, targetLocale);
    if (fallbackTranslated) {
        translationCache.set(hash, fallbackTranslated);
        writeTranslationJson(storagePath, {
            v: 1,
            locale: targetLocale,
            text: fallbackTranslated,
        } satisfies StoredSnippet).catch(() => {});
        return fallbackTranslated;
    }

    return text;
}
