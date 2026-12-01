import OpenAI from "openai";
import { unstable_cache } from "next/cache";
import { prisma, withDbRetry } from "@/lib/prisma";
import { Locale, SUPPORTED_LOCALES } from "@/lib/i18n";
import { LOCALE_NAMES } from "@/lib/translator";
import { getLocalSEOContext, LocalContextData } from "@/lib/local-seo-engine";
import {
    readTranslationJson,
    writeTranslationJson,
    deleteTranslationPaths,
} from "@/lib/translation-storage-client";

export const SYSTEM_EXPERT_SLUGS = new Set([
    "gainable-fr",
    "redaction-gainable",
    "bureau-etude-gainable",
]);

export interface StoredTranslatedSection {
    type: "section" | "video";
    title?: string;
    content?: Array<{ type: "h3" | "text" | "html"; value: string }>;
    image?: string | null; // Untouched original image URL
    alt?: string | null;   // Localized SEO alt text
    value?: string;        // Untouched original video URL (when type === "video")
}

export interface StoredLocalSEO {
    cityName: string;
    department: string;
    re2020Zone: string;
    summerPeakTemp: string;
    winterMinTemp: string;
    copEst: string;
    seerEst: string;
    estimatedSavingsPct: string;
    catchphrase: string;
    housingTip: string;
    climateZone: string;
    keyPoints: string[];
}

export interface StoredTranslatedArticle {
    version: 1;
    locale: Locale;
    slug: string;
    expertSlug: string;
    sourceUpdatedAt: string;
    publishedAt: string | null;
    // Dedicated per-language SEO metadata
    title: string;
    seoMetaTitle: string;
    metaDesc: string;
    altText: string;
    // Original untouched media URLs
    mainImage: string | null;
    videoUrl: string | null;
    targetCity: string | null;
    // Translated editorial body
    introduction: string | null;
    groupedSections: StoredTranslatedSection[];
    htmlFallback: string;
    articleBodyText: string;
    localSEO: StoredLocalSEO | null;
    faqs: Array<{ question: string; response: string }>;
}

export interface VariableExpertSummary {
    id: string;
    nom_entreprise: string;
    slug: string;
    ville: string;
    pays: string;
    code_postal: string;
    lat: number | null;
    lng: number | null;
    logo_url: string | null;
    site_web: string | null;
    telephone: string | null;
    expert_type: any;
}

export function getArticleStoragePath(
    locale: Locale,
    expertSlug: string,
    articleSlug: string
): string {
    return `articles/${locale}/${expertSlug}/${articleSlug}.json`;
}

/**
 * Variable company profile lookup — cached briefly (5 min) so company profile updates
 * (phone, logo, website, name) stay live without hitting PostgreSQL on every crawler hit.
 */
export const getVariableExpertProfile = unstable_cache(
    async (slug: string): Promise<VariableExpertSummary | null> => {
        if (!slug) return null;
        return await withDbRetry(() =>
            prisma.expert.findUnique({
                where: { slug },
                select: {
                    id: true,
                    nom_entreprise: true,
                    slug: true,
                    ville: true,
                    pays: true,
                    code_postal: true,
                    lat: true,
                    lng: true,
                    logo_url: true,
                    site_web: true,
                    telephone: true,
                    expert_type: true,
                },
            })
        );
    },
    ["ducted-variable-expert-profile-v1"],
    { revalidate: 300 }
);

/**
 * Recent articles for real artisan accounts only (never runs on the 56k system accounts).
 */
export const getArtisanRecentArticles = unstable_cache(
    async (expertId: string, excludeArticleSlug: string) => {
        return await withDbRetry(() =>
            prisma.article.findMany({
                where: {
                    expertId,
                    status: "PUBLISHED",
                    slug: { not: excludeArticleSlug },
                },
                orderBy: { createdAt: "desc" },
                take: 6,
                select: {
                    slug: true,
                    title: true,
                    targetCity: true,
                    mainImage: true,
                },
            })
        );
    },
    ["ducted-artisan-other-articles-v1"],
    { revalidate: 300 }
);

function extractImageFromHtml(html: string): {
    image: string | null;
    alt: string | null;
    cleanHtml: string;
} {
    let image: string | null = null;
    let alt: string | null = null;
    let cleanHtml = html;
    const imgMatch = html.match(/<img[^>]+src="([^">]+)"[^>]*>/i);
    if (imgMatch) {
        image = imgMatch[1];
        const altMatch = imgMatch[0].match(/alt="([^">]+)"/i);
        if (altMatch) alt = altMatch[1];
        cleanHtml = html.replace(/<figure[^>]*>[\s\S]*?<img[^>]*>[\s\S]*?<\/figure>/i, "");
        if (cleanHtml.length === html.length) {
            cleanHtml = html.replace(/<img[^>]*>/i, "");
        }
    }
    return { image, alt, cleanHtml };
}

function parseSourceSections(article: {
    content: string | null;
    jsonContent: any;
    targetCity: string | null;
}): { sections: StoredTranslatedSection[]; htmlFallback: string } {
    let articleContent = article.content || "";
    if (article.targetCity) {
        articleContent = articleContent.replace(
            /<div class="mt-12 p-8 bg-slate-900 text-white rounded-2xl text-center shadow-lg hover:shadow-2xl transition-all">[\s\S]*?<\/div>/,
            ""
        );
    }

    let rawBlocks: any[] = [];
    try {
        const parsed =
            typeof article.jsonContent === "string"
                ? JSON.parse(article.jsonContent)
                : article.jsonContent;
        rawBlocks = Array.isArray(parsed?.blocks) ? parsed.blocks : [];
    } catch {
        rawBlocks = [];
    }

    const groupedSections: StoredTranslatedSection[] = [];

    if (rawBlocks.length > 0) {
        let currentSection: StoredTranslatedSection | null = null;
        for (const block of rawBlocks) {
            if (block.type === "h2") {
                currentSection = {
                    type: "section",
                    title: String(block.value || ""),
                    content: [],
                    image: null,
                    alt: null,
                };
                groupedSections.push(currentSection);
            } else if (block.type === "image") {
                // Keep exact original image URL untouched
                if (currentSection) {
                    currentSection.image = block.value || null;
                    currentSection.alt = block.alt || null;
                } else {
                    currentSection = {
                        type: "section",
                        content: [],
                        image: block.value || null,
                        alt: block.alt || null,
                    };
                    groupedSections.push(currentSection);
                }
            } else if (block.type === "video") {
                groupedSections.push({ type: "video", value: block.value });
                currentSection = null;
            } else if (block.type === "text" || block.type === "h3") {
                if (!currentSection) {
                    currentSection = { type: "section", content: [] };
                    groupedSections.push(currentSection);
                }
                currentSection.content = currentSection.content || [];
                currentSection.content.push({
                    type: block.type,
                    value: String(block.value || ""),
                });
            }
        }
        return { sections: groupedSections, htmlFallback: "" };
    }

    if (articleContent.trim()) {
        const parts = articleContent.split(/<h2.*?>/i);
        for (let index = 0; index < parts.length; index++) {
            const part = parts[index];
            if (index === 0) {
                if (part.trim()) {
                    const { image, alt, cleanHtml } = extractImageFromHtml(part);
                    groupedSections.push({
                        type: "section",
                        content: [{ type: "html", value: cleanHtml }],
                        image,
                        alt,
                    });
                }
            } else {
                const closeIdx = part.indexOf("</h2>");
                if (closeIdx !== -1) {
                    const rawSectionTitle = part
                        .substring(0, closeIdx)
                        .replace(/<\/?[^>]+(>|$)/g, "");
                    const body = part.substring(closeIdx + 5);
                    const { image, alt, cleanHtml } = extractImageFromHtml(body);
                    groupedSections.push({
                        type: "section",
                        title: rawSectionTitle,
                        content: [{ type: "html", value: cleanHtml }],
                        image,
                        alt,
                    });
                }
            }
        }
        if (groupedSections.length > 0) {
            return { sections: groupedSections, htmlFallback: "" };
        }
    }

    return { sections: [], htmlFallback: articleContent };
}

/**
 * Translates an entire article + generates dedicated SEO tags for `locale` in ONE single
 * structured OpenAI JSON call. Image and video URLs are NEVER sent to OpenAI and are
 * preserved byte-for-byte from the source record.
 */
export async function buildTranslatedArticleCopy(
    expert: { slug: string; nom_entreprise: string; ville: string },
    article: {
        slug: string;
        title: string;
        introduction: string | null;
        content: string | null;
        jsonContent: any;
        mainImage: string | null;
        altText: string | null;
        videoUrl?: string | null;
        targetCity: string | null;
        metaDesc: string | null;
        faq: any;
        publishedAt: Date | string | null;
        updatedAt: Date | string;
    },
    locale: Locale
): Promise<{ data: StoredTranslatedArticle; translatedOk: boolean }> {
    const { sections: sourceSections, htmlFallback: sourceHtmlFallback } =
        parseSourceSections(article);

    const targetCity = article.targetCity || expert.ville || null;
    const rawLocalSEO: LocalContextData | null = targetCity
        ? getLocalSEOContext(targetCity)
        : null;

    const rawFaqs = Array.isArray(article.faq) ? article.faq : [];
    const effectiveSourceFaqs: Array<{ question: string; response: string }> =
        rawFaqs.length > 0
            ? rawFaqs.map((f: any) => ({
                  question: String(f.question || f.q || ""),
                  response: String(f.response || f.r || ""),
              }))
            : targetCity
              ? [
                    {
                        question: `HVAC & Ducted Air Conditioning — ${targetCity}`,
                        response: `In ${targetCity}, modern ducted heat pumps and air conditioning systems are engineered for high energy efficiency and all-season thermal comfort.`,
                    },
                ]
              : [];

    // Prepare text-only payload for OpenAI (zero image/video URLs included!)
    const translatableInput = {
        title: article.title,
        metaDesc: article.metaDesc || article.introduction?.slice(0, 160) || article.title,
        altText: article.altText || article.title,
        introduction: article.introduction || "",
        sections: sourceSections.map((sec) =>
            sec.type === "video"
                ? { type: "video" }
                : {
                      type: "section",
                      title: sec.title || "",
                      alt: sec.alt || "",
                      items: (sec.content || []).map((c) => c.value),
                  }
        ),
        htmlFallback: sourceSections.length === 0 ? sourceHtmlFallback : "",
        localSEO: rawLocalSEO
            ? {
                  catchphrase: rawLocalSEO.catchphrase,
                  housingTip: rawLocalSEO.housingTip,
                  climateZone: rawLocalSEO.climateZone,
                  keyPoints: rawLocalSEO.keyPoints,
              }
            : null,
        faqs: effectiveSourceFaqs,
    };

    let translatedPayload: typeof translatableInput | null = null;
    let seoMetaTitle = "";
    let translatedOk = false;

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
        try {
            const openai = new OpenAI({ apiKey });
            const targetLanguage = LOCALE_NAMES[locale] || "English";

            const completion = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                temperature: 0.1,
                response_format: { type: "json_object" },
                max_tokens: 4096,
                messages: [
                    {
                        role: "system",
                        content: `You are an elite multilingual HVAC SEO editor & translator.
Translate all string values in the input JSON into natural, professional ${targetLanguage}.
Rules:
1. Keep the EXACT same JSON structure and array lengths ("sections", "items", "faqs", "keyPoints").
2. Add a top-level string field "seoMetaTitle" (50-65 chars, optimized for Google SEO in ${targetLanguage}).
3. Optimize "metaDesc" (135-158 chars, compelling SEO meta description in ${targetLanguage}) and "altText" (descriptive SEO image alt text in ${targetLanguage}).
4. Preserve company names (e.g. "${expert.nom_entreprise}", "Daikin", "Mitsubishi", "Airzone"), city names (e.g. "${targetCity || ""}"), numbers, and any HTML tags (<p>, <h3>, <ul>, <li>, <strong>, <em>, <a>) without altering tag names or href/src attributes.
5. Output valid JSON only.`,
                    },
                    {
                        role: "user",
                        content: JSON.stringify(translatableInput),
                    },
                ],
            });

            const rawJson = completion.choices[0]?.message?.content?.trim();
            if (rawJson) {
                const parsed = JSON.parse(rawJson);
                if (parsed && typeof parsed.title === "string") {
                    translatedPayload = parsed;
                    seoMetaTitle =
                        typeof parsed.seoMetaTitle === "string" && parsed.seoMetaTitle.trim()
                            ? parsed.seoMetaTitle.trim()
                            : `${parsed.title} - ${expert.nom_entreprise} | DuctedExpert.com`;
                    translatedOk = true;
                }
            }
        } catch (err) {
            console.warn(`[article-translation-store] OpenAI batch fallback (${locale}):`, err);
        }
    }

    const active = translatedPayload || translatableInput;

    // Reconstruct sections keeping ORIGINAL untouched image & video URLs!
    const finalSections: StoredTranslatedSection[] = sourceSections.map((srcSec, idx) => {
        if (srcSec.type === "video") {
            return { type: "video", value: srcSec.value };
        }
        const trSec = Array.isArray(active.sections) ? active.sections[idx] : null;
        const trItems = Array.isArray(trSec?.items) ? trSec.items : [];
        return {
            type: "section",
            title:
                typeof trSec?.title === "string" && trSec.title.trim()
                    ? trSec.title
                    : srcSec.title,
            image: srcSec.image ?? null, // Original image URL preserved 100%
            alt:
                typeof trSec?.alt === "string" && trSec.alt.trim()
                    ? trSec.alt
                    : srcSec.alt ?? null,
            content: (srcSec.content || []).map((srcItem, itemIdx) => ({
                type: srcItem.type,
                value:
                    typeof trItems[itemIdx] === "string" && trItems[itemIdx].trim()
                        ? trItems[itemIdx]
                        : srcItem.value,
            })),
        };
    });

    const finalHtmlFallback =
        typeof active.htmlFallback === "string" && active.htmlFallback.trim()
            ? active.htmlFallback
            : sourceHtmlFallback;

    const finalLocalSEO: StoredLocalSEO | null = rawLocalSEO
        ? {
              cityName: rawLocalSEO.cityName,
              department: rawLocalSEO.department,
              re2020Zone: rawLocalSEO.re2020Zone,
              summerPeakTemp: rawLocalSEO.summerPeakTemp,
              winterMinTemp: rawLocalSEO.winterMinTemp,
              copEst: rawLocalSEO.copEst,
              seerEst: rawLocalSEO.seerEst,
              estimatedSavingsPct: rawLocalSEO.estimatedSavingsPct,
              catchphrase: active.localSEO?.catchphrase || rawLocalSEO.catchphrase,
              housingTip: active.localSEO?.housingTip || rawLocalSEO.housingTip,
              climateZone: active.localSEO?.climateZone || rawLocalSEO.climateZone,
              keyPoints:
                  Array.isArray(active.localSEO?.keyPoints) &&
                  active.localSEO.keyPoints.length > 0
                      ? active.localSEO.keyPoints
                      : rawLocalSEO.keyPoints,
          }
        : null;

    const finalFaqs =
        Array.isArray(active.faqs) && active.faqs.length > 0
            ? active.faqs.map((f: any, i: number) => ({
                  question: String(
                      f?.question || effectiveSourceFaqs[i]?.question || ""
                  ),
                  response: String(
                      f?.response || effectiveSourceFaqs[i]?.response || ""
                  ),
              }))
            : effectiveSourceFaqs;

    const bodyParts: string[] = [];
    for (const sec of finalSections) {
        if (sec.title) bodyParts.push(sec.title);
        for (const c of sec.content || []) {
            bodyParts.push(c.value.replace(/<[^>]+>/g, " "));
        }
    }
    const articleBodyText = (
        bodyParts.join(" ").trim() || finalHtmlFallback.replace(/<[^>]+>/g, " ").trim()
    ).slice(0, 5000);

    const publishedIso = article.publishedAt
        ? new Date(article.publishedAt).toISOString()
        : null;
    const updatedIso = new Date(article.updatedAt).toISOString();

    const finalTitle = active.title || article.title;
    const finalIntro = active.introduction || article.introduction || null;
    const finalMetaDesc = (
        active.metaDesc ||
        finalIntro?.slice(0, 158) ||
        `${finalTitle} - ${expert.nom_entreprise}`
    ).slice(0, 165);

    const stored: StoredTranslatedArticle = {
        version: 1,
        locale,
        slug: article.slug,
        expertSlug: expert.slug,
        sourceUpdatedAt: updatedIso,
        publishedAt: publishedIso,
        title: finalTitle,
        seoMetaTitle:
            seoMetaTitle || `${finalTitle} - ${expert.nom_entreprise} | DuctedExpert.com`,
        metaDesc: finalMetaDesc,
        altText: active.altText || article.altText || finalTitle,
        mainImage: article.mainImage || null, // Original photo URL untouched
        videoUrl: article.videoUrl || null,   // Original video URL untouched
        targetCity,
        introduction: finalIntro,
        groupedSections: finalSections,
        htmlFallback: finalHtmlFallback,
        articleBodyText,
        localSEO: finalLocalSEO,
        faqs: finalFaqs,
    };

    return { data: stored, translatedOk };
}

/**
 * Main entry point for DuctedExpert article pages:
 * 1. Reads pre-stored per-language copy from `translations-store/articles/{locale}/{expertSlug}/{articleSlug}.json`
 *    -> ZERO PostgreSQL Article queries and ZERO OpenAI calls!
 * 2. If not yet stored, loads source Article once from DB, builds translated copy + SEO tags,
 *    and stores it permanently in `translations-store` for all future visits.
 */
export async function getOrCreateLocalizedArticle(
    expert: VariableExpertSummary,
    articleSlug: string,
    locale: Locale
): Promise<StoredTranslatedArticle | null> {
    const isSystem =
        SYSTEM_EXPERT_SLUGS.has(expert.slug) || expert.slug.includes("redaction");
    const storagePath = getArticleStoragePath(locale, expert.slug, articleSlug);

    // 1. Check permanent per-language store first (0 DB queries on Article, 0 OpenAI calls!)
    const existing = await readTranslationJson<StoredTranslatedArticle>(storagePath, {
        revalidate: isSystem ? 86400 : 300,
        tags: [`stored-article-${expert.slug}-${articleSlug}`],
    });

    if (existing && existing.version === 1 && existing.title) {
        return existing;
    }

    // 2. Fallback: load source French article once from PostgreSQL
    const sourceArticle = await withDbRetry(() =>
        prisma.article.findUnique({
            where: {
                expertId_slug: {
                    expertId: expert.id,
                    slug: articleSlug,
                },
            },
        })
    );

    if (!sourceArticle || sourceArticle.status !== "PUBLISHED") {
        return null;
    }

    const { data, translatedOk } = await buildTranslatedArticleCopy(
        expert,
        sourceArticle,
        locale
    );

    // 3. Persist permanently in per-language storage so future requests never re-translate
    if (translatedOk) {
        await writeTranslationJson(storagePath, data);
    }

    return data;
}

/**
 * Automatically creates & stores independent translated copies across all 6 DuctedExpert
 * languages (`en`, `de`, `fi`, `es`, `it`, `ar`) whenever a client publishes/updates an article.
 */
export async function syncArticleAcrossAllLocales(
    expert: { slug: string; nom_entreprise: string; ville: string },
    article: {
        slug: string;
        title: string;
        introduction: string | null;
        content: string | null;
        jsonContent: any;
        mainImage: string | null;
        altText: string | null;
        videoUrl?: string | null;
        targetCity: string | null;
        metaDesc: string | null;
        faq: any;
        publishedAt: Date | string | null;
        updatedAt: Date | string;
    }
): Promise<void> {
    await Promise.allSettled(
        SUPPORTED_LOCALES.map(async (locale) => {
            const { data, translatedOk } = await buildTranslatedArticleCopy(
                expert,
                article,
                locale
            );
            if (translatedOk) {
                const path = getArticleStoragePath(locale, expert.slug, article.slug);
                await writeTranslationJson(path, data);
            }
        })
    );
}

/**
 * Removes all per-language copies when an article is deleted or reverted to DRAFT.
 */
export async function deleteArticleAcrossAllLocales(
    expertSlug: string,
    articleSlug: string
): Promise<void> {
    const paths = SUPPORTED_LOCALES.map((locale) =>
        getArticleStoragePath(locale, expertSlug, articleSlug)
    );
    await deleteTranslationPaths(paths);
}
