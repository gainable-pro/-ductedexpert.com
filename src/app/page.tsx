import { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import SearchPageClient from '@/app/trouver-installateur/search-client';
import { getExperts } from '@/lib/experts';
import { ItemListJsonLd, normalizeCountryIso } from '@/components/seo/JsonLd';
import { getCountryMapView } from '@/lib/geo-sort';
import { getServerLocale } from '@/lib/server-locale';
import { Locale, getAlternatesUrls, getDictionary, getLocalizedUrl, withLocalePath } from '@/lib/i18n';
import { ShieldCheck, Award, Globe2, ArrowRight } from 'lucide-react';
import { HomeFaqAccordion } from '@/components/features/home-faq-accordion';
import { INTERNATIONAL_MARKETS, getMarketIndexableLocales } from '@/data/international-markets';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    const homeLanguages = {
        ...getAlternatesUrls('/'),
        'fr-FR': 'https://www.gainable.fr/',
        'fr-MA': 'https://www.gainable.ma/',
    };

    return {
        title: dict.home.metaTitle,
        description: dict.home.metaDesc,
        alternates: {
            canonical: `https://www.ductedexpert.com/${locale}`,
            languages: homeLanguages,
        },
        openGraph: {
            title: dict.home.metaTitle,
            description: dict.home.metaDesc,
            url: `https://www.ductedexpert.com/${locale}`,
            siteName: 'DuctedExpert',
            images: ['/ductedexpert-logo.png'],
        }
    };
}

export default async function SearchPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const resolvedParams = await searchParams;
    const headerList = await headers();
    const locale = await getServerLocale();
    const dict = getDictionary(locale);

    const latStr = headerList.get("x-vercel-ip-latitude");
    const lngStr = headerList.get("x-vercel-ip-longitude");
    const rawIpCountry =
        (resolvedParams.testCountry as string) ||
        headerList.get("x-vercel-ip-country") ||
        headerList.get("cf-ipcountry") ||
        "";
    const detectedIpCountry = rawIpCountry ? normalizeCountryIso(rawIpCountry, "") : "";
    const localeDefaultMarket: Record<Locale, string> = {
        en: "US",
        de: "DE",
        es: "ES",
        it: "IT",
        fi: "FI",
        ar: "SA",
    };
    // When search engines (crawling from US IP) fetch /es, /it, /de, /fi, /ar without explicit testCountry,
    // serve that language's primary market pros & map in SSR HTML while live /api/geo updates real human visitors on mount
    const ipCountry =
        !resolvedParams.testCountry && locale !== "en" && (!detectedIpCountry || detectedIpCountry === "US")
            ? localeDefaultMarket[locale]
            : detectedIpCountry;
    const testLat = resolvedParams.testLat ? parseFloat(resolvedParams.testLat as string) : undefined;
    const testLng = resolvedParams.testLng ? parseFloat(resolvedParams.testLng as string) : undefined;

    const ipLat = testLat || (latStr ? parseFloat(latStr) : undefined);
    const ipLng = testLng || (lngStr ? parseFloat(lngStr) : undefined);

    const initialView = getCountryMapView(ipCountry, { center: [48.5, 8.0], zoom: 4 });

    const activeCity = (resolvedParams.city as string)?.trim() || "";

    const filters = {
        q: (resolvedParams.q as string)?.trim() || "",
        city: activeCity,
        country: (resolvedParams.country as string)?.trim() || "",
        types: Array.isArray(resolvedParams.type) ? resolvedParams.type : (resolvedParams.type ? [resolvedParams.type as string] : []),
        technologies: (resolvedParams.technologies as string)?.split(",").filter(Boolean) || [],
        batiments: (resolvedParams.batiments as string)?.split(",").filter(Boolean) || [],
        interventions: (resolvedParams.interventions as string)?.split(",").filter(Boolean) || [],
        verified: resolvedParams.verified === "true" || resolvedParams.verified === "1",
        ipLat,
        ipLng,
        ipCountry,
    };

    const filterParam = resolvedParams.filter as string;
    if (filterParam === 'bureau_etude') {
        if (!filters.types.includes('bureau')) filters.types.push('bureau');
    } else if (!filterParam && filters.types.length === 0) {
        filters.types.push('societe', 'bureau');
    }

    const allFetchedExperts = await getExperts(filters);
    // Keep client payload lean (strip long description text) so homepage HTML stays fast & lightweight even with 200+ pros
    const initialExperts = allFetchedExperts.map((exp) => ({
        id: exp.id,
        slug: exp.slug,
        name: exp.name,
        city: exp.city,
        country: exp.country,
        expertTypes: exp.expertTypes,
        interventions: exp.interventions,
        technologies: exp.technologies,
        marques: exp.marques,
        logoUrl: exp.logoUrl,
        coverPhoto: (exp as any).coverPhoto || null,
        telephone: exp.telephone,
        lat: exp.lat,
        lng: exp.lng,
        isLabeled: exp.isLabeled,
    }));
    const faqItems = dict.home.faq;

    return (
        <div className="flex flex-col min-h-screen">
            {initialExperts.length > 0 && (
                <ItemListJsonLd
                    name={dict.home.nearbyExperts}
                    description={dict.home.metaDesc}
                    locale={locale}
                    items={initialExperts.slice(0, 20).map(expert => ({
                        name: expert.name,
                        slug: expert.slug,
                        city: expert.city,
                        postalCode: (expert as any).postalCode,
                        streetAddress: (expert as any).streetAddress,
                        country: expert.country || 'GB',
                        image: expert.coverPhoto || expert.logoUrl,
                        telephone: expert.telephone,
                        lat: expert.lat,
                        lng: expert.lng,
                        expertTypes: expert.expertTypes,
                        isLabeled: expert.isLabeled
                    }))}
                />
            )}

            {/* VISIBLE ABOVE-THE-FOLD H1 BANNER — LIGHT BRAND PALETTE (ALIGNED WITH GAINABLE) */}
            <section className="bg-gradient-to-r from-slate-50/90 via-white to-[#FFFDF7] border-b border-slate-200/80 py-3.5 md:py-4">
                <div className="container mx-auto px-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
                    <div className="border-l-[3px] rtl:border-l-0 rtl:border-r-[3px] border-[#D59B2B] pl-3.5 rtl:pl-0 rtl:pr-3.5">
                        <h1 className="text-base sm:text-lg md:text-xl font-bold text-[#1F2D3D] leading-snug tracking-tight">
                            {dict.home.seoMainTitle}
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            {dict.home.metaDesc}
                        </p>
                    </div>
                    <div className="hidden lg:flex items-center gap-2 shrink-0 text-xs font-semibold text-[#B88622] bg-[#FFF8ED] border border-[#D59B2B]/35 px-3.5 py-1.5 rounded-full shadow-2xs">
                        <ShieldCheck className="w-4 h-4 text-[#D59B2B]" />
                        <span>{dict.home.geoCheck1}</span>
                    </div>
                </div>
            </section>

            <SearchPageClient initialExperts={initialExperts} initialView={initialView} />

            {/* GEO / AEO OVERVIEW + INTERNATIONAL COUNTRY HUB LINKS */}
            <section className="bg-[#162230] text-white py-14 md:py-16 border-y border-slate-800/80">
                <div className="container mx-auto px-4 max-w-5xl">
                    <div className="border-l-2 rtl:border-l-0 rtl:border-r-2 border-[#D59B2B] pl-5 md:pl-7 rtl:pl-0 rtl:pr-5 md:rtl:pr-7 mb-10">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D59B2B] mb-2">
                            {dict.home.geoBadge}
                        </p>
                        <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white leading-snug">
                            {dict.home.geoTitle}
                        </h2>
                        <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-3xl">
                            {dict.home.geoText}
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-white/10">
                        <div className="flex items-start gap-3.5">
                            <ShieldCheck className="w-5 h-5 text-[#D59B2B] shrink-0 mt-0.5" />
                            <span className="text-sm font-medium text-slate-200">{dict.home.geoCheck1}</span>
                        </div>
                        <div className="flex items-start gap-3.5">
                            <Award className="w-5 h-5 text-[#D59B2B] shrink-0 mt-0.5" />
                            <span className="text-sm font-medium text-slate-200">{dict.home.geoCheck2}</span>
                        </div>
                        <div className="flex items-start gap-3.5">
                            <Globe2 className="w-5 h-5 text-[#D59B2B] shrink-0 mt-0.5" />
                            <span className="text-sm font-medium text-slate-200">{dict.home.geoCheck3}</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-8 mt-8 border-t border-white/10">
                        {INTERNATIONAL_MARKETS.map((m) => {
                            const targetLoc = (getMarketIndexableLocales(m).includes(locale) ? locale : 'en') as Locale;
                            return (
                                <Link
                                    key={m.slug}
                                    href={withLocalePath(`/hvac/${m.slug}`, targetLoc)}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-[#D59B2B]/20 border border-white/10 hover:border-[#D59B2B]/50 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                                >
                                    {m.name[locale] || m.name.en}
                                </Link>
                            );
                        })}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-4 mt-4 border-t border-white/5 text-xs text-slate-400">
                        <Link href="/en" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">English</Link>
                        <Link href="/de" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">Deutsch</Link>
                        <Link href="/es" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">Español</Link>
                        <Link href="/it" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">Italiano</Link>
                        <Link href="/fi" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">Suomi</Link>
                        <Link href="/ar" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">العربية</Link>
                        <a href="https://www.gainable.fr/" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">France • Belgique • Suisse (Gainable.fr)</a>
                        <a href="https://www.gainable.ma/" className="px-2.5 py-1 rounded bg-white/5 hover:text-white transition-colors">Maroc (Gainable.ma)</a>
                    </div>
                </div>
            </section>

            {/* INTERNATIONAL ENGINEERING PILLARS */}
            <section className="bg-white py-16 md:py-20 border-b border-slate-100">
                <div className="container mx-auto px-4 max-w-5xl">
                    <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
                        <div className="border-t border-slate-200 pt-5">
                            <span className="text-xs font-bold tracking-widest text-[#D59B2B] uppercase">01</span>
                            <h2 className="text-lg font-bold text-[#1F2D3D] mt-1.5 mb-2.5">{dict.home.seoBlock1Title}</h2>
                            <p className="text-slate-600 text-sm md:text-[15px] leading-relaxed">
                                {dict.home.seoBlock1Text}
                            </p>
                        </div>
                        <div className="border-t border-slate-200 pt-5">
                            <span className="text-xs font-bold tracking-widest text-[#D59B2B] uppercase">02</span>
                            <h2 className="text-lg font-bold text-[#1F2D3D] mt-1.5 mb-2.5">{dict.home.seoBlock2Title}</h2>
                            <p className="text-slate-600 text-sm md:text-[15px] leading-relaxed">
                                {dict.home.seoBlock2Text}
                            </p>
                        </div>
                        <div className="border-t border-slate-200 pt-5">
                            <span className="text-xs font-bold tracking-widest text-[#D59B2B] uppercase">03</span>
                            <h2 className="text-lg font-bold text-[#1F2D3D] mt-1.5 mb-2.5">{dict.home.seoBlock3Title}</h2>
                            <p className="text-slate-600 text-sm md:text-[15px] leading-relaxed">
                                {dict.home.seoBlock3Text}
                            </p>
                        </div>
                        <div className="border-t border-slate-200 pt-5">
                            <span className="text-xs font-bold tracking-widest text-[#D59B2B] uppercase">04</span>
                            <h2 className="text-lg font-bold text-[#1F2D3D] mt-1.5 mb-2.5">{dict.home.seoBlock4Title}</h2>
                            <p className="text-slate-600 text-sm md:text-[15px] leading-relaxed">
                                {dict.home.seoBlock4Text}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* VISIBLE FAQ ACCORDION (No retired FAQPage JSON-LD) */}
            <section className="py-16 md:py-20 bg-white">
                <div className="container mx-auto px-4 max-w-4xl">
                    <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] text-center mb-10">
                        {dict.home.faqTitle}
                    </h2>
                    <HomeFaqAccordion items={faqItems} />
                </div>
            </section>
        </div>
    );
}
