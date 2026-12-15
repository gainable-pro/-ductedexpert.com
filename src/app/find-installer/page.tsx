import { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, ShieldCheck, ArrowRight, Wrench } from 'lucide-react';
import { getServerLocale } from '@/lib/server-locale';
import { Locale, getLocalizedAlternates, getLocalizedUrl, withLocalePath } from '@/lib/i18n';
import { INTERNATIONAL_MARKETS, getCityDisplayName, getMarketIndexableLocales } from '@/data/international-markets';
import { prisma, withDbRetry } from '@/lib/prisma';
import { ItemListJsonLd, JsonLd, normalizeCountryIso } from '@/components/seo/JsonLd';
import { ContactWizard } from '@/components/features/contact/contact-wizard';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

const DIRECTORY_COPY: Record<Locale, {
    metaTitle: string;
    metaDesc: string;
    badge: string;
    h1: string;
    subtitle: string;
    marketsH2: string;
    viewCountryHub: string;
    onboardingTitle: string;
    onboardingText: string;
    quoteBtn: string;
    proBtn: string;
    prosH2: string;
}> = {
    en: {
        metaTitle: "Find Licensed Concealed Ducted HVAC & VRF Contractors — Global Directory | DuctedExpert",
        metaDesc: "Browse international concealed ducted air conditioning markets, VRF/VRV climate engineering hubs, and licensed HVAC contractor onboarding across 12 countries.",
        badge: "International Concealed HVAC & VRF Directory",
        h1: "Find Licensed Concealed Ducted HVAC Contractors & VRF Engineering Hubs",
        subtitle: "Explore regional thermal load benchmarks, turnkey installation pricing, and accredited HVAC contractor matching across 12 international markets.",
        marketsH2: "International Concealed Ducted HVAC & VRF Country Hubs",
        viewCountryHub: "Country Hub →",
        onboardingTitle: "Verified International Contractor Onboarding Open",
        onboardingText: "We strictly verify F-Gas / EPA refrigerant licenses and HVAC liability coverage before publishing contractor profiles. Submit your project brief for direct 0% commission matching, or apply for accreditation as a licensed mechanical contractor.",
        quoteBtn: "Request Direct Project Quote",
        proBtn: "Register as Licensed HVAC Contractor",
        prosH2: "Accredited International HVAC Specialists",
    },
    de: {
        metaTitle: "Kälteanlagenbauer & TGA-Fachplaner finden — Kanal-Klimaanlagen Verzeichnis | DuctedExpert",
        metaDesc: "Internationales Fachverzeichnis für verdeckte Kanal-Klimaanlagen, VRF/VRV-Zonensysteme und TGA-Fachplanung mit regionalen Kosten- und Förderleitfäden.",
        badge: "Internationales Verzeichnis • Kanal-Klimatechnik & TGA",
        h1: "Zertifizierte Kälteanlagenbauer & VRF-Ländermärkte finden",
        subtitle: "Wählen Sie Ihr Land oder Ihre Stadt für regionale Kühllast-Auslegungsdaten, Richtpreise und geprüfte Fachbetriebs-Vermittlung ohne Provision.",
        marketsH2: "Ländermärkte für Kanal-Klimaanlagen & VRF-Systeme",
        viewCountryHub: "Länder-Hub →",
        onboardingTitle: "Akkreditierung für zertifizierte Kälte-Klima-Fachbetriebe geöffnet",
        onboardingText: "Wir listen ausschließlich geprüfte Fachbetriebe mit gültigem Kälteschein (F-Gase) und Betriebshaftpflicht. Fordern Sie direkt ein Projektangebot an oder registrieren Sie Ihren Fachbetrieb.",
        quoteBtn: "Direktes Projektangebot anfordern",
        proBtn: "Als Fachbetrieb / TGA-Büro registrieren",
        prosH2: "Akkreditierte Internationale Klima-Fachbetriebe",
    },
    es: {
        metaTitle: "Buscar Instaladores Habilitados de Conductos y VRF — Directorio HVAC | DuctedExpert",
        metaDesc: "Directorio internacional de aire acondicionado por conductos, climatización invisible zonificada e ingenierías HVAC en 12 mercados internacionales.",
        badge: "Directorio Internacional • Conductos e Ingeniería VRF",
        h1: "Buscar Instaladores Habilitados de Aire Acondicionado por Conductos y VRF",
        subtitle: "Consulte guías nacionales de cargas térmicas, precios llave en mano e incentivos energéticos, o solicite presupuesto directo con 0 % comisión.",
        marketsH2: "Mercados Nacionales de Climatización por Conductos y VRF",
        viewCountryHub: "Ver país →",
        onboardingTitle: "Acreditación Abierta para Empresas Instaladoras Habilitadas",
        onboardingText: "Verificamos documentalmente la habilitación térmica, certificación de gases fluorados y seguro RC antes de publicar perfiles. Envíe su proyecto o solicite el alta profesional.",
        quoteBtn: "Solicitar Presupuesto Directo",
        proBtn: "Registrar Empresa Instaladora HVAC",
        prosH2: "Empresas Internacionales HVAC Verificadas",
    },
    it: {
        metaTitle: "Trova Installatori Qualificati Climatizzazione Canalizzata e VRF — Directory | DuctedExpert",
        metaDesc: "Directory internazionale per climatizzazione canalizzata invisibile, sistemi multi-zona VRF e progettazione termotecnica qualificata in 12 Paesi.",
        badge: "Directory Internazionale • Impianti Canalizzati e VRF",
        h1: "Trova Installatori Qualificati di Climatizzazione Canalizzata e Sistemi VRF",
        subtitle: "Esplora gli hub nazionali con temperature di progetto, costi chiavi in mano e detrazioni, oppure richiedi un preventivo diretto a zero commissioni.",
        marketsH2: "Hub Nazionali di Climatizzazione Canalizzata Invisibile e VRF",
        viewCountryHub: "Hub Paese →",
        onboardingTitle: "Accreditamento Aperto per Installatori F-Gas & Studi Termotecnici",
        onboardingText: "Verifichiamo visura camerale, patentino F-Gas e polizza RCT prima di pubblicare ogni profilo. Invia la richiesta di progetto o candidati come professionista.",
        quoteBtn: "Richiedi Preventivo Diretto",
        proBtn: "Candidati come Installatore / Studio HVAC",
        prosH2: "Specialisti Internazionali HVAC Accreditati",
    },
    fi: {
        metaTitle: "Etsi Kanavailmastoinnin ja VRF-Järjestelmien Urakoitsija — LVI-Hakemisto | DuctedExpert",
        metaDesc: "Kansainvälinen kanavailmastoinnin, piilotettujen lämpöpumppujärjestelmien ja LVI-suunnittelun hakemisto 12 maassa ilman välityspalkkiota.",
        badge: "Kansainvälinen Kanavailmastointi- ja VRF-Hakemisto",
        h1: "Etsi Sertifioitu Kanavailmastoinnin Urakoitsija ja Maakohtaiset LVI-Oppaat",
        subtitle: "Tutustu maakohtaisiin mitoituslämpötiloihin, kustannusarvioihin ja energiatukiin tai jätä suora tarjouspyyntö 0 % välityspalkkiolla.",
        marketsH2: "Maakohtaiset Kanavailmastoinnin ja VRF-Tekniikan Keskukset",
        viewCountryHub: "Avaa maa-opas →",
        onboardingTitle: "Varmennettujen LVI-Urakoitsijoiden Haku Avoinna",
        onboardingText: "Tarkastamme kylmäaineluvat ja vastuuvakuutukset ennen yritysprofiilin julkaisua. Pyydä suora tarjous kohteeseesi tai hae verkoston jäsenyyttä.",
        quoteBtn: "Pyydä Suora Projektitarjous",
        proBtn: "Hae Sertifioiduksi LVI-Urakoitsijaksi",
        prosH2: "Varmennetut Kansainväliset LVI-Asiantuntijat",
    },
    ar: {
        metaTitle: "دليل مقاولي التكييف المخفي (كونسيلد / دكت) وهندسة VRF المعتمدين | DuctedExpert",
        metaDesc: "تصفح الدليل الدولي لأسواق التكييف المخفي (كونسيلد / دكت)، أنظمة التكييف المركزي VRF، وتكاليف التنفيذ في السعودية والإمارات وقطر والمغرب وأوروبا وأمريكا.",
        badge: "الدليل الدولي لمقاولي التكييف المخفي وأنظمة VRF",
        h1: "دليل مقاولي التكييف المخفي (كونسيلد / دكت) ومراكز هندسة VRF الدولية",
        subtitle: "استعرض الأدلة الهندسية وتكاليف التنفيذ في 12 دولة، أو أرسل طلب عرض سعر مباشر بنسبة 0% عمولة.",
        marketsH2: "الأسواق والمراكز الإقليمية لأنظمة التكييف المخفي وVRF",
        viewCountryHub: "← دليل الدولة",
        onboardingTitle: "باب اعتماد مقاولي التكييف والمكاتب الهندسية مفتوح دولياً",
        onboardingText: "ندقق التراخيص الرسمية والتأمين المهني وسابقة مشاريع الدكت والـ VRF قبل نشر أي شركة. أرسل تفاصيل مشروعك للتعاقد المباشر أو سجل شركتك المعتمدة.",
        quoteBtn: "طلب عرض سعر هندسي مباشر",
        proBtn: "تسجيل شركة تكييف أو مكتب هندسي",
        prosH2: "شركات ومكاتب هندسة التكييف المعتمدة",
    },
};

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const copy = DIRECTORY_COPY[locale] || DIRECTORY_COPY.en;
    const canonicalUrl = `https://www.ductedexpert.com${getLocalizedUrl('findInstaller', locale)}`;

    return {
        title: copy.metaTitle,
        description: copy.metaDesc,
        alternates: {
            canonical: canonicalUrl,
            languages: getLocalizedAlternates('findInstaller'),
        },
        openGraph: {
            title: copy.metaTitle,
            description: copy.metaDesc,
            url: canonicalUrl,
            siteName: 'DuctedExpert',
            type: 'website',
        },
    };
}

export default async function FindInstallerPage() {
    const locale = await getServerLocale();
    const copy = DIRECTORY_COPY[locale] || DIRECTORY_COPY.en;
    const isRtl = locale === 'ar';

    // Strictly fetch NON-FR verified international pros only!
    let intlExperts: any[] = [];
    try {
        const raw = await withDbRetry(() =>
            prisma.expert.findMany({
                where: {
                    status: 'active',
                    slug: { notIn: ['gainable-fr', 'redaction-gainable', 'bureau-etude-gainable'] },
                },
                orderBy: [{ is_labeled: 'desc' }, { created_at: 'desc' }],
                take: 24,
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
                },
            })
        );
        intlExperts = raw.filter((e) => {
            if (e.expert_type === 'diagnostics_dpe') return false;
            if (
                e.slug.startsWith('climatisation-pompe-a-chaleur-') ||
                e.slug.startsWith('bureau-etude-thermique-') ||
                e.slug.startsWith('diagnostic-immobilier-')
            ) {
                return false;
            }
            return normalizeCountryIso(e.pays, 'FR') !== 'FR';
        });
    } catch {
        intlExperts = [];
    }

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `https://www.ductedexpert.com/${locale}` },
            { '@type': 'ListItem', position: 2, name: copy.h1, item: `https://www.ductedexpert.com${getLocalizedUrl('findInstaller', locale)}` },
        ],
    };

    return (
        <div className={`bg-slate-50 min-h-screen pb-20 ${isRtl ? 'font-tajawal text-right' : 'text-left'}`}>
            <JsonLd data={breadcrumbSchema} />
            {intlExperts.length > 0 && (
                <ItemListJsonLd
                    name={copy.prosH2}
                    description={copy.metaDesc}
                    locale={locale}
                    items={intlExperts.map(e => ({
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
            )}

            {/* HERO DIRECTORY */}
            <div className="bg-[#1F2D3D] text-white py-16 px-6 border-b border-slate-800">
                <div className="max-w-5xl mx-auto text-center space-y-4">
                    <div className="inline-flex items-center gap-2 bg-[#D59B2B]/20 text-[#D59B2B] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border border-[#D59B2B]/30">
                        <ShieldCheck className="w-4 h-4" />
                        <span>{copy.badge}</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
                        {copy.h1}
                    </h1>
                    <p className="text-slate-300 text-base md:text-lg max-w-3xl mx-auto leading-relaxed">
                        {copy.subtitle}
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 mt-12 space-y-16">
                {/* VERIFIED INTERNATIONAL EXPERTS OR HONEST ONBOARDING BLOCK */}
                {intlExperts.length > 0 ? (
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                        <h2 className="text-2xl font-bold text-[#1F2D3D] mb-6">
                            {copy.prosH2}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {intlExperts.map((exp) => (
                                <Link
                                    key={exp.slug}
                                    href={withLocalePath(`/pro/${exp.slug}`, locale)}
                                    className="p-5 rounded-xl border border-slate-100 hover:border-[#D59B2B] hover:shadow-md transition-all bg-slate-50 hover:bg-white group"
                                >
                                    <h3 className="font-bold text-[#1F2D3D] group-hover:text-[#D59B2B] transition-colors">
                                        {exp.nom_entreprise}
                                    </h3>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                                        <MapPin className="w-3.5 h-3.5 text-[#D59B2B]" />
                                        <span>{exp.ville}, {exp.pays}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                ) : (
                    <section className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-200/90">
                        <div className="max-w-3xl space-y-4">
                            <h2 className="text-2xl font-bold text-[#1F2D3D]">
                                {copy.onboardingTitle}
                            </h2>
                            <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                                {copy.onboardingText}
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2">
                                <ContactWizard
                                    triggerButton={
                                        <Button className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-11 px-6">
                                            {copy.quoteBtn}
                                            <ArrowRight className={`w-4 h-4 ml-2 ${isRtl ? 'rotate-180 mr-2 ml-0' : ''}`} />
                                        </Button>
                                    }
                                />
                                <Link href={withLocalePath('/inscription', locale)}>
                                    <Button variant="outline" className="border-slate-300 text-[#1F2D3D] hover:border-[#D59B2B] font-semibold h-11 px-6">
                                        <Wrench className="w-4 h-4 mr-2 text-[#D59B2B]" />
                                        {copy.proBtn}
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </section>
                )}

                {/* INTERNATIONAL COUNTRY HUBS & CITIES GRID */}
                <section className="space-y-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] text-center">
                        {copy.marketsH2}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {INTERNATIONAL_MARKETS.map((country) => {
                            const cName = country.name[locale] || country.name.en;
                            const targetLoc = (getMarketIndexableLocales(country).includes(locale) ? locale : 'en') as Locale;
                            return (
                                <div key={country.slug} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-xl font-bold text-[#1F2D3D] border-b border-slate-100 pb-3 mb-4 flex items-center justify-between gap-2">
                                            <Link
                                                href={withLocalePath(`/hvac/${country.slug}`, targetLoc)}
                                                className="hover:text-[#D59B2B] transition-colors"
                                            >
                                                {cName}
                                            </Link>
                                            <Link
                                                href={withLocalePath(`/hvac/${country.slug}`, targetLoc)}
                                                className="text-xs text-[#D59B2B] font-bold hover:underline shrink-0"
                                            >
                                                {copy.viewCountryHub}
                                            </Link>
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {country.cities.slice(0, 10).map((c) => (
                                                <Link
                                                    key={c.slug}
                                                    href={withLocalePath(`/hvac/${country.slug}/${c.slug}`, targetLoc)}
                                                    className="text-xs bg-slate-50 hover:bg-[#FFF8ED] text-slate-700 hover:text-[#D59B2B] px-3 py-1.5 rounded-lg border border-slate-200/70 transition-colors"
                                                >
                                                    {getCityDisplayName(c, targetLoc)}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}
