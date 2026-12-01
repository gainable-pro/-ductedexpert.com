import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { enUS, de, fi, es, it, arSA } from "date-fns/locale";
import { Calendar, User, MapPin } from "lucide-react";
import { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { prisma, withDbRetry } from "@/lib/prisma";
import { getServerLocale } from "@/lib/server-locale";
import { Locale, withLocalePath, getAlternatesUrls, LOCALE_LABELS } from "@/lib/i18n";
import { translateText } from "@/lib/translator";

const SYSTEM_SLUGS = ["gainable-fr", "redaction-gainable", "bureau-etude-gainable"];

export const dynamic = "force-dynamic";

const DATE_LOCALES: Record<Locale, any> = {
    en: enUS,
    de,
    fi,
    es,
    it,
    ar: arSA,
};

const PAGE_I18N: Record<
    Locale,
    {
        metaTitle: string;
        metaDesc: string;
        heroTitle: string;
        heroSubtitle: string;
        countBadge: string;
        adviceTag: string;
        prevBtn: string;
        nextBtn: string;
        emptyText: string;
    }
> = {
    en: {
        metaTitle: "HVAC & Ducted Air Conditioning Articles & Guides | DuctedExpert.com",
        metaDesc: "Explore expert guides, real installations, and technical advice on ducted air conditioning, heat pumps, and energy efficiency.",
        heroTitle: "Articles & Expert Advice",
        heroSubtitle: "Insights and real-world installations from certified HVAC professionals: ducted air conditioning, heat pumps, thermal studies, and energy savings.",
        countBadge: "Explore {count} expert articles",
        adviceTag: "Advice",
        prevBtn: "Previous",
        nextBtn: "Next",
        emptyText: "No published articles yet.",
    },
    de: {
        metaTitle: "Fachartikel & Ratgeber für Klimaanlagen & Wärmepumpen | DuctedExpert.com",
        metaDesc: "Entdecken Sie Fachratgeber, reale Referenzprojekte und Expertenwissen rund um Kanal-Klimaanlagen, Wärmepumpen und Energieeffizienz.",
        heroTitle: "Fachartikel & Expertenrat",
        heroSubtitle: "Praxiswissen und Projektreferenzen unserer zertifizierten HVAC-Fachbetriebe zu Kanal-Klimaanlagen, Wärmepumpen und Energieeinsparung.",
        countBadge: "Entdecken Sie {count} Fachartikel",
        adviceTag: "Ratgeber",
        prevBtn: "Zurück",
        nextBtn: "Weiter",
        emptyText: "Derzeit sind noch keine Artikel veröffentlicht.",
    },
    fi: {
        metaTitle: "LVI-, ilmastointi- ja lämpöpumppuartikkelit | DuctedExpert.com",
        metaDesc: "Tutustu asiantuntijaoppaisiin, toteutettuihin kohteisiin ja teknisiin neuvoihin kanavoitavasta ilmastoinnista ja lämpöpumpuista.",
        heroTitle: "Artikkelit & Asiantuntijaneuvot",
        heroSubtitle: "Sertifioitujen LVI-ammattilaisten oppaat ja toteutukset: kanavoitava ilmastointi, lämpöpumput ja energiatehokkuus.",
        countBadge: "Tutustu {count} asiantuntija-artikkeliin",
        adviceTag: "Neuvo",
        prevBtn: "Edellinen",
        nextBtn: "Seuraava",
        emptyText: "Ei julkaistuja artikkeleita vielä.",
    },
    es: {
        metaTitle: "Artículos y Consejos de Climatización por Conductos | DuctedExpert.com",
        metaDesc: "Descubra guías técnicas, instalaciones reales y consejos de expertos sobre aire acondicionado por conductos, aerotermia y ahorro energético.",
        heroTitle: "Artículos y Consejos de Expertos",
        heroSubtitle: "La experiencia de nuestros instaladores certificados: climatización por conductos, bombas de calor, estudios térmicos y eficiencia energética.",
        countBadge: "Descubra nuestros {count} artículos de expertos",
        adviceTag: "Consejo",
        prevBtn: "Anterior",
        nextBtn: "Siguiente",
        emptyText: "Aún no hay artículos publicados.",
    },
    it: {
        metaTitle: "Articoli e Guide sulla Climatizzazione Canalizzata | DuctedExpert.com",
        metaDesc: "Scopri guide tecniche, installazioni reali e consigli degli esperti su climatizzazione canalizzata, pompe di calore e risparmio energetico.",
        heroTitle: "Articoli e Consigli degli Esperti",
        heroSubtitle: "L'esperienza dei nostri professionisti certificati: climatizzazione canalizzata, pompe di calore, studi termici ed efficienza energetica.",
        countBadge: "Scopri i nostri {count} articoli di esperti",
        adviceTag: "Consiglio",
        prevBtn: "Precedente",
        nextBtn: "Successivo",
        emptyText: "Nessun articolo pubblicato al momento.",
    },
    ar: {
        metaTitle: "مقالات ونصائح التكييف المخفي والمضخات الحرارية | DuctedExpert.com",
        metaDesc: "اكتشف أدلة فنية ومشاريع حقيقية ونصائح المهندسين المعتمدين حول أنظمة التكييف المركزي المخفي والمضخات الحرارية وترشيد الطاقة.",
        heroTitle: "المقالات ونصائح الخبراء",
        heroSubtitle: "خبرة المهندسين والفنيين المعتمدين في خدمتك: أنظمة التكييف المخفي، المضخات الحرارية، الدراسات الهندسية وكفاءة الطاقة.",
        countBadge: "اكتشف {count} مقالاً من خبرائنا",
        adviceTag: "نصيحة",
        prevBtn: "السابق",
        nextBtn: "التالي",
        emptyText: "لا توجد مقالات منشورة حالياً.",
    },
};

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const copy = PAGE_I18N[locale] || PAGE_I18N.en;
    const canonical = `https://www.ductedexpert.com/${locale}/articles`;

    return {
        title: copy.metaTitle,
        description: copy.metaDesc,
        alternates: {
            canonical,
            languages: getAlternatesUrls("/articles"),
        },
        openGraph: {
            title: copy.metaTitle,
            description: copy.metaDesc,
            url: canonical,
            locale: LOCALE_LABELS[locale]?.ogLocale || "en_US",
            siteName: "DuctedExpert.com",
            type: "website",
        },
    };
}

const getArticlesData = unstable_cache(
    async (page: number) => {
        const safePage = Math.max(1, Number.isFinite(page) ? page : 1);
        const take = 15;
        const skip = (safePage - 1) * take;

        const articleSummarySelect = {
            id: true,
            title: true,
            slug: true,
            introduction: true,
            mainImage: true,
            altText: true,
            targetCity: true,
            publishedAt: true,
            createdAt: true,
            updatedAt: true,
            expert: {
                select: {
                    slug: true,
                    nom_entreprise: true,
                    ville: true,
                    logo_url: true,
                    expert_type: true,
                },
            },
        };

        return await withDbRetry(async () => {
            const allExperts = await prisma.expert.findMany({
                select: { id: true, slug: true },
            });
            const systemSet = new Set(SYSTEM_SLUGS);
            const realArtisanIds = allExperts
                .filter((e) => !systemSet.has(e.slug))
                .map((e) => e.id);
            const systemExpertIds = allExperts
                .filter((e) => systemSet.has(e.slug))
                .map((e) => e.id);

            const [artisanCount, approxRes] = await Promise.all([
                realArtisanIds.length > 0
                    ? prisma.article.count({
                          where: {
                              status: "PUBLISHED",
                              expertId: { in: realArtisanIds },
                          },
                      })
                    : Promise.resolve(0),
                prisma.$queryRaw<Array<{ approx: number }>>`SELECT GREATEST(0, reltuples::int) AS approx FROM pg_class WHERE relname = 'Article' LIMIT 1`,
            ]);

            const totalApprox = approxRes?.[0]?.approx || 56000;
            const systemCount = Math.max(0, totalApprox - artisanCount);
            const totalCount = artisanCount + systemCount;
            let articles: any[] = [];

            if (skip < artisanCount && realArtisanIds.length > 0) {
                const artisanArticles = await prisma.article.findMany({
                    where: {
                        status: "PUBLISHED",
                        expertId: { in: realArtisanIds },
                    },
                    orderBy: { createdAt: "desc" },
                    take,
                    skip,
                    select: articleSummarySelect,
                });
                articles = [...artisanArticles];
            }

            if (articles.length < take) {
                const remainingTake = take - articles.length;
                const systemSkip = Math.max(0, skip - artisanCount);
                const systemArticles = await prisma.article.findMany({
                    where: {
                        status: "PUBLISHED",
                        expertId: { in: systemExpertIds },
                    },
                    orderBy: { createdAt: "desc" },
                    take: remainingTake,
                    skip: systemSkip,
                    select: articleSummarySelect,
                });
                articles = [...articles, ...systemArticles];
            }

            return {
                articles,
                totalCount,
                totalPages: Math.max(1, Math.ceil(totalCount / take)),
            };
        });
    },
    ["ducted-articles-listing-page-v1"],
    { revalidate: 600 }
);

export default async function ArticlesPage({
    searchParams,
}: {
    searchParams: Promise<{ page?: string }>;
}) {
    const params = await searchParams;
    const locale = await getServerLocale();
    const copy = PAGE_I18N[locale] || PAGE_I18N.en;
    const dateLoc = DATE_LOCALES[locale] || enUS;
    const isRtl = locale === "ar";

    const currentPage = Math.max(1, parseInt(params?.page || "1", 10) || 1);
    const { articles, totalCount, totalPages } = await getArticlesData(currentPage);

    // Localize titles & introductions via persistent `translations-store/snippets/{locale}`
    const localizedArticles = await Promise.all(
        articles.map(async (article: any) => ({
            ...article,
            localizedTitle: await translateText(article.title, locale, "title"),
            localizedIntro: article.introduction
                ? await translateText(article.introduction, locale, "expert_description")
                : null,
        }))
    );

    const formattedCount = totalCount.toLocaleString(
        locale === "de"
            ? "de-DE"
            : locale === "es"
              ? "es-ES"
              : locale === "it"
                ? "it-IT"
                : locale === "fi"
                  ? "fi-FI"
                  : locale === "ar"
                    ? "ar-SA"
                    : "en-US"
    );

    return (
        <div className="bg-slate-50 min-h-screen pb-20" dir={isRtl ? "rtl" : "ltr"}>
            {/* HERO */}
            <div className="bg-[#1F2D3D] text-white py-20 px-6">
                <div className="max-w-7xl mx-auto text-center space-y-6">
                    <h1 className="text-4xl md:text-5xl font-bold">{copy.heroTitle}</h1>
                    <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-6">
                        {copy.heroSubtitle}
                    </p>
                    <div className="inline-block bg-[#D59B2B]/20 border border-[#D59B2B]/30 rounded-full px-6 py-2 text-[#D59B2B] font-semibold tracking-wide">
                        {copy.countBadge.replace("{count}", formattedCount)}
                    </div>
                </div>
            </div>

            {/* LIST */}
            <div className="max-w-7xl mx-auto px-6 mt-12 relative z-10">
                {localizedArticles.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {localizedArticles.map((article: any) => {
                                const displayDate = new Date(
                                    article.publishedAt || article.createdAt || Date.now()
                                );
                                const articleHref = withLocalePath(
                                    `/entreprise/${article.expert.slug}/articles/${article.slug}`,
                                    locale
                                );
                                return (
                                    <Link key={article.id} href={articleHref} className="group">
                                        <article className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 h-full flex flex-col">
                                            {/* Image */}
                                            <div className="relative h-56 bg-slate-200 overflow-hidden">
                                                {article.mainImage ? (
                                                    <Image
                                                        src={
                                                            article.mainImage.startsWith("http") ||
                                                            article.mainImage.startsWith("/")
                                                                ? article.mainImage
                                                                : `/${article.mainImage}`
                                                        }
                                                        alt={article.localizedTitle || article.title}
                                                        fill
                                                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                        <span className="text-4xl">📝</span>
                                                    </div>
                                                )}
                                                <div className={`absolute top-4 ${isRtl ? "right-4" : "left-4"}`}>
                                                    <span className="bg-white/95 backdrop-blur-sm text-[#D59B2B] font-bold px-3 py-1 rounded text-xs uppercase tracking-wider shadow-sm">
                                                        {copy.adviceTag}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Content */}
                                            <div className="p-6 flex-1 flex flex-col">
                                                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                                                    <Calendar className="w-3 h-3" />
                                                    <time dateTime={displayDate.toISOString()}>
                                                        {format(displayDate, "d MMMM yyyy", {
                                                            locale: dateLoc,
                                                        })}
                                                    </time>
                                                    {article.targetCity && (
                                                        <>
                                                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                                            <span className="text-[#D59B2B] font-medium truncate max-w-[120px]">
                                                                {article.targetCity}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>

                                                <h2 className="text-xl font-bold text-[#1F2D3D] mb-3 line-clamp-2 group-hover:text-[#D59B2B] transition-colors">
                                                    {article.localizedTitle || article.title}
                                                </h2>

                                                {article.localizedIntro && (
                                                    <p className="text-slate-600 text-sm line-clamp-3 mb-6 flex-1">
                                                        {article.localizedIntro}
                                                    </p>
                                                )}

                                                {/* Author Footer */}
                                                <div className="pt-4 mt-auto border-t border-slate-50 flex items-center gap-3">
                                                    {article.expert.logo_url ? (
                                                        <Image
                                                            src={article.expert.logo_url}
                                                            alt={article.expert.nom_entreprise}
                                                            width={32}
                                                            height={32}
                                                            className="rounded-full flex-shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                                            <User className="w-4 h-4 text-slate-400" />
                                                        </div>
                                                    )}
                                                    <div className="flex flex-col overflow-hidden">
                                                        <span className="text-xs font-bold text-[#1F2D3D] truncate">
                                                            {article.expert.nom_entreprise}
                                                        </span>
                                                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                                            <MapPin className="w-3 h-3 flex-shrink-0" />
                                                            <span className="truncate">
                                                                {article.expert.ville}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </article>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* PAGINATION */}
                        {totalPages > 1 && (
                            <div className="mt-16 flex justify-center items-center gap-2 flex-wrap">
                                {currentPage > 1 && (
                                    <Link
                                        href={`${withLocalePath("/articles", locale)}?page=${currentPage - 1}`}
                                        className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#D59B2B] hover:text-[#D59B2B] transition-all"
                                    >
                                        {copy.prevBtn}
                                    </Link>
                                )}

                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let start = Math.max(1, currentPage - 2);
                                    const end = Math.min(totalPages, start + 4);
                                    if (end - start < 4) {
                                        start = Math.max(1, end - 4);
                                    }
                                    const pageNum = start + i;
                                    if (pageNum > totalPages) return null;

                                    return (
                                        <Link
                                            key={pageNum}
                                            href={`${withLocalePath("/articles", locale)}?page=${pageNum}`}
                                            className={`w-10 h-10 flex items-center justify-center rounded-lg border transition-all ${
                                                pageNum === currentPage
                                                    ? "bg-[#D59B2B] text-white border-[#D59B2B] font-bold shadow-md"
                                                    : "bg-white text-slate-600 border-slate-200 hover:border-[#D59B2B] hover:text-[#D59B2B]"
                                            }`}
                                        >
                                            {pageNum}
                                        </Link>
                                    );
                                })}

                                {currentPage < totalPages && (
                                    <Link
                                        href={`${withLocalePath("/articles", locale)}?page=${currentPage + 1}`}
                                        className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#D59B2B] hover:text-[#D59B2B] transition-all"
                                    >
                                        {copy.nextBtn}
                                    </Link>
                                )}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                        <p className="text-slate-500 text-lg">{copy.emptyText}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
