import { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CITIES_100 } from "@/data/cities-100";
import { CITIES_EXTENDED } from "@/data/cities-extended";
import { slugify } from '@/lib/utils';
import { prisma, withDbRetry } from '@/lib/prisma';
import { ItemListJsonLd, JsonLd } from '@/components/seo/JsonLd';
import { getServerLocale } from '@/lib/server-locale';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: "Ducted Air Conditioning & Heat Pump Installers Directory | DuctedExpert.com",
    description: "Find a certified ducted air conditioning, reversible heat pump, and VRV/VRF installer near you.",
    alternates: {
        canonical: 'https://www.ductedexpert.com/trouver-installateur',
    },
};

export default async function DirectoryPage() {
    const locale = await getServerLocale();
    const ALL_CITIES = [...CITIES_100, ...CITIES_EXTENDED];
    
    // Group cities by region
    const regionsMap = new Map<string, typeof ALL_CITIES>();
    ALL_CITIES.forEach(city => {
        const region = city.region || 'Autres';
        if (!regionsMap.has(region)) {
            regionsMap.set(region, []);
        }
        regionsMap.get(region)!.push(city);
    });

    let activeExperts: any[] = [];
    try {
        activeExperts = await withDbRetry(() =>
            prisma.expert.findMany({
                where: {
                    status: 'active',
                    slug: { notIn: ['gainable-fr', 'redaction-gainable', 'bureau-etude-gainable'] },
                },
                orderBy: [{ is_labeled: 'desc' }, { created_at: 'desc' }],
                take: 12,
                select: {
                    slug: true,
                    nom_entreprise: true,
                    ville: true,
                    code_postal: true,
                    adresse: true,
                    pays: true,
                    telephone: true,
                    lat: true,
                    lng: true,
                    logo_url: true,
                    expert_type: true,
                    is_labeled: true,
                    photos: { take: 1, select: { photo_url: true } },
                }
            })
        );
    } catch {
        activeExperts = [];
    }

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `https://www.ductedexpert.com/${locale}` },
            { '@type': 'ListItem', position: 2, name: 'HVAC & Ducted Installers Directory', item: `https://www.ductedexpert.com/${locale}/find-installer` },
        ],
    };

    return (
        <div className="bg-slate-50 min-h-screen pb-20">
            <JsonLd data={breadcrumbSchema} />
            <ItemListJsonLd
                name="Verified Ducted Air Conditioning & Heat Pump Installers Directory"
                description="Official directory of vetted and certified HVAC contractors, heat pump installers, and thermal engineering offices on DuctedExpert.com"
                locale={locale}
                items={activeExperts.map(e => ({
                    name: e.nom_entreprise,
                    slug: e.slug,
                    city: e.ville,
                    postalCode: e.code_postal,
                    streetAddress: e.adresse,
                    country: e.pays,
                    image: e.photos?.[0]?.photo_url || e.logo_url || undefined,
                    telephone: e.telephone,
                    lat: e.lat,
                    lng: e.lng,
                    expertTypes: [e.expert_type],
                    isLabeled: e.is_labeled
                }))}
            />

            {/* HERO DIRECTORY */}
            <div className="bg-[#1F2D3D] text-white py-16 px-6">
                <div className="max-w-6xl mx-auto text-center space-y-4">
                    <div className="inline-flex items-center gap-2 bg-[#D59B2B]/20 text-[#D59B2B] px-4 py-1.5 rounded-full text-sm font-semibold border border-[#D59B2B]/30">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Réseau National Vérifié RGE QualiPAC</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
                        Annuaire des Installateurs de Climatisation Gainable
                    </h1>
                    <p className="text-slate-300 text-lg max-w-2xl mx-auto">
                        Sélectionnez votre région ou votre ville pour contacter un artisan frigoriste certifié ou un bureau d'étude thermique qualifié.
                    </p>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="max-w-7xl mx-auto px-6 mt-12 space-y-16">
                {/* ACTIVE EXPERTS HIGHLIGHT */}
                {activeExperts.length > 0 && (
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                        <h2 className="text-2xl font-bold text-[#1F2D3D] mb-6 flex items-center gap-3">
                            <CheckCircle2 className="w-6 h-6 text-[#D59B2B]" />
                            <span>Installateurs RGE à la Une</span>
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {activeExperts.map((exp) => (
                                <Link
                                    key={exp.slug}
                                    href={`/pro/${exp.slug}`}
                                    className="p-5 rounded-xl border border-slate-100 hover:border-[#D59B2B] hover:shadow-md transition-all bg-slate-50 hover:bg-white group"
                                >
                                    <h3 className="font-bold text-[#1F2D3D] group-hover:text-[#D59B2B] transition-colors">
                                        {exp.nom_entreprise}
                                    </h3>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                                        <MapPin className="w-3.5 h-3.5 text-[#D59B2B]" />
                                        <span>{exp.ville}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* REGIONS & CITIES DIRECTORY GRID */}
                <section className="space-y-8">
                    <h2 className="text-2xl font-bold text-[#1F2D3D] text-center">
                        Trouver un Installateur par Région & Département
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {Array.from(regionsMap.entries()).map(([region, cities]) => (
                            <div key={region} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col">
                                <h3 className="text-xl font-bold text-[#1F2D3D] border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
                                    <span>{region}</span>
                                    <Link 
                                        href={`/trouver-installateur/${slugify(region)}`}
                                        className="text-xs text-[#D59B2B] font-semibold hover:underline"
                                    >
                                        Voir la région →
                                    </Link>
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {cities.slice(0, 10).map((c) => (
                                        <Link
                                            key={c.slug}
                                            href={`/climatisation/${c.slug}`}
                                            className="text-xs bg-slate-50 hover:bg-[#FFF8ED] text-slate-700 hover:text-[#D59B2B] px-3 py-1.5 rounded-lg border border-slate-100 transition-colors"
                                        >
                                            {c.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
