import { Metadata } from 'next';
import { headers } from 'next/headers';
import SearchPageClient from '@/app/trouver-installateur/search-client';
import { getExperts } from '@/lib/experts';
import { JsonLd, ItemListJsonLd } from '@/components/seo/JsonLd';
import { getServerLocale } from '@/lib/server-locale';
import { getAlternatesUrls, getDictionary } from '@/lib/i18n';
import { ShieldCheck, Award, Globe2 } from 'lucide-react';
import { HomeFaqAccordion } from '@/components/features/home-faq-accordion';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);

    return {
        title: dict.home.metaTitle,
        description: dict.home.metaDesc,
        alternates: {
            canonical: `https://www.ductedexpert.com/${locale}`,
            languages: getAlternatesUrls('/'),
        },
        openGraph: {
            title: dict.home.metaTitle,
            description: dict.home.metaDesc,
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
    const testLat = resolvedParams.testLat ? parseFloat(resolvedParams.testLat as string) : undefined;
    const testLng = resolvedParams.testLng ? parseFloat(resolvedParams.testLng as string) : undefined;

    const ipLat = testLat || (latStr ? parseFloat(latStr) : undefined);
    const ipLng = testLng || (lngStr ? parseFloat(lngStr) : undefined);

    const initialView = { center: [47.5, 4.5], zoom: 5 };

    const activeCity = (resolvedParams.city as string)?.trim() || "";

    const filters = {
        q: (resolvedParams.q as string)?.trim() || "",
        city: activeCity,
        country: (resolvedParams.country as string)?.trim() || "",
        types: Array.isArray(resolvedParams.type) ? resolvedParams.type : (resolvedParams.type ? [resolvedParams.type as string] : []),
        technologies: (resolvedParams.technologies as string)?.split(",").filter(Boolean) || [],
        batiments: (resolvedParams.batiments as string)?.split(",").filter(Boolean) || [],
        interventions: (resolvedParams.interventions as string)?.split(",").filter(Boolean) || [],
        ipLat,
        ipLng,
    };

    const filterParam = resolvedParams.filter as string;
    if (filterParam === 'bureau_etude') {
        if (!filters.types.includes('bureau')) filters.types.push('bureau');
    } else if (!filterParam && filters.types.length === 0) {
        filters.types.push('societe', 'bureau');
    }

    const initialExperts = await getExperts(filters);

    const faqItems = dict.home.faq;

    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer
            }
        }))
    };

    return (
        <div className="flex flex-col min-h-screen">
            <JsonLd data={faqSchema} />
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
                    country: expert.country || 'FR',
                    image: expert.coverPhoto || expert.logoUrl,
                    telephone: expert.telephone,
                    lat: expert.lat,
                    lng: expert.lng,
                    expertTypes: expert.expertTypes,
                    isLabeled: expert.isLabeled
                }))}
            />
            <SearchPageClient initialExperts={initialExperts} initialView={initialView} />

            {/* BLOC GEO / AEO (International Search & AI Overview Optimization) */}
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
                </div>
            </section>

            {/* International SEO Content Section */}
            <section className="bg-white py-16 md:py-20 border-b border-slate-100">
                <div className="container mx-auto px-4 max-w-5xl">
                    <div className="max-w-3xl mx-auto text-center mb-12">
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#1F2D3D] leading-tight">
                            {dict.home.seoMainTitle}
                        </h1>
                    </div>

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

            {/* FAQ Section */}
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
