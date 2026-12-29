import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getServerLocale } from '@/lib/server-locale';
import { Locale, withLocalePath, getLocalizedUrl, translateTerm } from '@/lib/i18n';
import { getMarketCountry, getCityDisplayName, getMarketIndexableLocales, INTERNATIONAL_MARKETS } from '@/data/international-markets';
import { getVerifiedCountryPros } from '@/lib/city-pro-matcher';
import {
    MapPin,
    Shield,
    Thermometer,
    ArrowRight,
    Sparkles,
    Building2,
    DollarSign,
    Award,
    CheckCircle2,
    Wrench
} from 'lucide-react';
import { ContactWizard } from '@/components/features/contact/contact-wizard';
import { Button } from '@/components/ui/button';
import { ItemListJsonLd, resolveProNativeLocale, sanitizePostalCode } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

interface CountryPageProps {
    params: Promise<{
        country: string;
    }>;
}

const COUNTRY_UI: Record<Locale, {
    home: string;
    directoryLabel: string;
    grantPrefix: string;
    rangePrefix: string;
    quoteBtn: string;
    quoteSub: string;
    onboardingBadge: string;
    onboardingTitle: (countryName: string) => string;
    onboardingDesc: (countryName: string) => string;
    applyProBtn: string;
    citiesSectionTitle: (countryName: string) => string;
    citiesSectionSub: string;
    verifiedProsTitle: (countryName: string) => string;
    engineeringTitle: (countryName: string) => string;
    engineeringBullets: string[];
    otherMarketsTitle: string;
    viewCityGuide: string;
}> = {
    en: {
        home: "Home",
        directoryLabel: "International HVAC Markets",
        grantPrefix: "Incentive & Efficiency Program",
        rangePrefix: "Typical Turnkey Range",
        quoteBtn: "Request Direct Project Quote",
        quoteSub: "0% commission • Licensed HVAC & VRF Engineering • Zero lead brokers",
        onboardingBadge: "Verified Network Expansion",
        onboardingTitle: (c) => `Verified Contractor Onboarding Open in ${c}`,
        onboardingDesc: (c) => `We strictly verify trade licenses, refrigerant handling credentials, and HVAC liability insurance before listing any company in ${c}. Property owners can submit a project brief for direct matching, and licensed HVAC contractors or MEP engineering offices in ${c} can apply for accreditation.`,
        applyProBtn: "Apply as Licensed HVAC Contractor",
        citiesSectionTitle: (c) => `Major Concealed Ducted HVAC & VRF Markets in ${c}`,
        citiesSectionSub: "Select a metropolitan area for climate load design temperatures, turnkey cost benchmarks, and regional rebates.",
        verifiedProsTitle: (c) => `Accredited Concealed Ducted HVAC Contractors in ${c}`,
        engineeringTitle: (c) => `Central Ducted & VRF Engineering Standards in ${c}`,
        engineeringBullets: [
            "Room-by-room BTU / kW sensible and latent thermal load design before equipment selection.",
            "Static pressure duct sizing and acoustic plenum attenuation targeting < 22 dB(A) in bedrooms.",
            "Multi-zone motorized damper and VRF inverter staging for up to 35–45% seasonal energy savings.",
        ],
        otherMarketsTitle: "Explore Other International HVAC Hubs",
        viewCityGuide: "Climate & Cost Guide",
    },
    de: {
        home: "Startseite",
        directoryLabel: "Internationale Klimatechnik-Märkte",
        grantPrefix: "Förder- & Effizienzprogramm",
        rangePrefix: "Richtpreis Schlüsselfertig",
        quoteBtn: "Direktes Projektangebot anfordern",
        quoteSub: "0 % Provision • TGA-Fachplanung & Kälteanlagenbauer • Kein Lead-Weiterverkauf",
        onboardingBadge: "Qualitätsgeprüfter Netzwerkaufbau",
        onboardingTitle: (c) => `Akkreditierung für geprüfte Klima-Fachbetriebe in ${c} geöffnet`,
        onboardingDesc: (c) => `Wir listen in ${c} ausschließlich zertifizierte Kälte-Klima-Fachbetriebe und TGA-Ingenieurbüros mit nachgewiesener F-Gase-/Kälteschein-Zertifizierung und Betriebshaftpflicht. Bauherren können ihr Projekt direkt einreichen; qualifizierte Fachbetriebe aus ${c} können sich jetzt akkreditieren.`,
        applyProBtn: "Als Fachbetrieb / TGA-Büro bewerben",
        citiesSectionTitle: (c) => `Regionale Zentren für Kanal-Klimaanlagen & VRF-Systeme in ${c}`,
        citiesSectionSub: "Wählen Sie eine Stadt für lokale Auslegungstemperaturen, Richtpreise und Förderprogramme.",
        verifiedProsTitle: (c) => `Zertifizierte Kanal-Klima- & Wärmepumpen-Fachbetriebe in ${c}`,
        engineeringTitle: (c) => `Standards für verdeckte Klimatechnik & TGA-Planung in ${c}`,
        engineeringBullets: [
            "Raumweise Heiz- und Kühllastberechnung sowie präzise Kanalnetz- und Statikdruck-Auslegung.",
            "Schallgedämmte Zwischendecken-Plenen für flüsterleisen Betrieb unter 22 dB(A).",
            "Mehrzonen-Klappensteuerung und VRF/VRV-Invertertechnik für maximale Jahresarbeitszahlen (SCOP/SEER).",
        ],
        otherMarketsTitle: "Weitere internationale Ländermärkte",
        viewCityGuide: "Klima- & Kostenleitfaden",
    },
    es: {
        home: "Inicio",
        directoryLabel: "Mercados Internacionales HVAC",
        grantPrefix: "Programa de Eficiencia y Ayudas",
        rangePrefix: "Rango Llave en Mano",
        quoteBtn: "Solicitar Presupuesto Directo",
        quoteSub: "0 % comisión • Ingeniería HVAC e Instaladores Habilitados • Sin reventa de contactos",
        onboardingBadge: "Acreditación Abierta",
        onboardingTitle: (c) => `Acreditación Abierta para Instaladores Habilitados en ${c}`,
        onboardingDesc: (c) => `En ${c} solo publicamos empresas instaladoras e ingenierías HVAC verificadas documentalmente (habilitación térmica, gases fluorados y seguro RC específico). Los propietarios pueden enviar su proyecto directamente y los instaladores cualificados en ${c} pueden solicitar su alta.`,
        applyProBtn: "Solicitar Alta como Empresa HVAC",
        citiesSectionTitle: (c) => `Principales Ciudades de Climatización por Conductos en ${c}`,
        citiesSectionSub: "Consulte temperaturas de diseño térmico, costes orientativos por vivienda e incentivos locales.",
        verifiedProsTitle: (c) => `Empresas Verificadas de Aire Acondicionado por Conductos en ${c}`,
        engineeringTitle: (c) => `Estándares de Ingeniería de Conductos y VRF en ${c}`,
        engineeringBullets: [
            "Cálculo riguroso de cargas térmicas sensibles y latentes antes de seleccionar la unidad interior.",
            "Dimensionamiento de presión estática y plénums acústicos para un confort silencioso < 22 dB(A).",
            "Zonificación inteligente por compuertas motorizadas y sistemas VRF/VRV de alta eficiencia estacional.",
        ],
        otherMarketsTitle: "Otros Mercados Internacionales HVAC",
        viewCityGuide: "Guía de Clima y Precios",
    },
    it: {
        home: "Home",
        directoryLabel: "Mercati Internazionali HVAC",
        grantPrefix: "Incentivi ed Efficienza Energetica",
        rangePrefix: "Fascia Chiavi in Mano",
        quoteBtn: "Richiedi Preventivo Diretto",
        quoteSub: "0 % commissioni • Progettazione Termotecnica & Installatori F-Gas • Zero intermediari",
        onboardingBadge: "Accreditamento Aperto",
        onboardingTitle: (c) => `Accreditamento Aperto per Installatori Qualificati in ${c}`,
        onboardingDesc: (c) => `In ${c} selezioniamo esclusivamente aziende termoidrauliche e studi termotecnici con certificazione F-Gas, abilitazione impiantistica e polizza RCT verificata. I committenti possono inviare la richiesta di progetto e i professionisti qualificati in ${c} possono candidarsi.`,
        applyProBtn: "Candidati come Installatore / Studio HVAC",
        citiesSectionTitle: (c) => `Principali Aree per Climatizzazione Canalizzata e VRF in ${c}`,
        citiesSectionSub: "Seleziona una città per dati climatici di progetto, stime dei costi chiavi in mano e detrazioni.",
        verifiedProsTitle: (c) => `Installatori Verificati di Impianti Canalizzati in ${c}`,
        engineeringTitle: (c) => `Standard di Progettazione Aeraulica e VRF in ${c}`,
        engineeringBullets: [
            "Calcolo dei carichi termici estivi e invernali stanza per stanza e bilanciamento delle portate d'aria.",
            "Dimensionamento della prevalenza statica e plenum fonoassorbenti sotto i 22 dB(A).",
            "Sistemi multi-zona VRF e serrande motorizzate per ridurre i consumi elettrici fino al 40 %.",
        ],
        otherMarketsTitle: "Altri Hub Internazionali HVAC",
        viewCityGuide: "Guida Clima e Costi",
    },
    fi: {
        home: "Etusivu",
        directoryLabel: "Kansainväliset LVI-Markkinat",
        grantPrefix: "Energiatuki & Vähennykset",
        rangePrefix: "Avaimet Käteen -Hintataso",
        quoteBtn: "Pyydä Suora Projektitarjous",
        quoteSub: "0 % provisio • LVI-Suunnittelu ja Sertifioidut Urakoitsijat • Ei liidien jälleenmyyntiä",
        onboardingBadge: "Urakoitsijahaku Avoinna",
        onboardingTitle: (c) => `Varmennettujen LVI-Urakoitsijoiden Haku Avoinna: ${c}`,
        onboardingDesc: (c) => `Hyväksymme kohteessa ${c} vain virallisesti rekisteröidyt ja kylmäaineluvitetut LVI-urakoitsijat sekä suunnittelutoimistot. Kiinteistönomistajat voivat jättää tarjouspyynnön suoraan ja pätevät urakoitsijat voivat hakea verkoston jäsenyyttä.`,
        applyProBtn: "Hae Sertifioiduksi LVI-Urakoitsijaksi",
        citiesSectionTitle: (c) => `Keskeiset Kanavailmastoinnin ja Lämpöpumppujen Alueet — ${c}`,
        citiesSectionSub: "Valitse kaupunki nähdäksesi mitoituslämpötilat, kustannusarviot ja paikalliset energiatuet.",
        verifiedProsTitle: (c) => `Varmennetut Kanavailmastoinnin Urakoitsijat — ${c}`,
        engineeringTitle: (c) => `Kanavailmastoinnin ja VRF-Suunnittelun Laatukriteerit (${c})`,
        engineeringBullets: [
            "Huonekohtainen jäähdytys- ja lämmitystehon mitoitus sekä staattisen paineen kanavalaskenta.",
            "Äänenvaimennetut jakolaatikot ja linjasäleiköt (< 22 dB(A)) makuu- ja oleskelutiloihin.",
            "Vyöhykeohjaus ja korkean SCOP/SEER-hyötysuhteen invertteritekniikka ympärivuotiseen käyttöön.",
        ],
        otherMarketsTitle: "Muut Kansainväliset LVI-Markkinat",
        viewCityGuide: "Ilmasto- ja Hintaopas",
    },
    ar: {
        home: "الرئيسية",
        directoryLabel: "الأسواق الدولية للتكييف المركزي",
        grantPrefix: "معايير وبرامج كفاءة الطاقة",
        rangePrefix: "النطاق التقديري للتنفيذ المتكامل",
        quoteBtn: "طلب عرض سعر هندسي مباشر",
        quoteSub: "0% عمولة • هندسة التكييف المركزي VRF ومقاولون معتمدون • بدون وسطاء",
        onboardingBadge: "اعتماد المقاولين مفتوح",
        onboardingTitle: (c) => `باب اعتماد مقاولي ومكاتب هندسة التكييف مفتوح في ${c}`,
        onboardingDesc: (c) => `نعتمد في ${c} حصرياً شركات مقاولات التكييف والمكاتب الهندسية المرخصة رسمياً بعد تدقيق السجل التجاري والتأمين المهني وسابقة مشاريع الدكت والـ VRF. يمكن لأصحاب المشاريع طلب عرض سعر مباشر، كما يمكن للشركات المؤهلة في ${c} التقدم بطلب الانضمام.`,
        applyProBtn: "تسجيل شركة تكييف أو مكتب هندسي",
        citiesSectionTitle: (c) => `أبرز مدن ومناطق التكييف المخفي (كونسيلد / دكت) في ${c}`,
        citiesSectionSub: "اختر المدينة للاطلاع على درجات الحرارة التصميمية، التكلفة التقديرية، واشتراطات كفاءة الطاقة.",
        verifiedProsTitle: (c) => `مقاولو التكييف المخفي وVRF المعتمدون في ${c}`,
        engineeringTitle: (c) => `المعايير الهندسية لأنظمة التكييف المخفي وVRF في ${c}`,
        engineeringBullets: [
            "حساب الأحمال الحرارية المحسوسة والكامنة والضغط الاستاتيكي لشبكات الدكت قبل اعتماد السعات.",
            "عزل صوتي وحراري لصناديق التوزيع ومجاري الهواء لتحقيق هدوء فائق أقل من 22 ديسيبل.",
            "أنظمة تدفق متغير VRF/VRV ودمبرات تحكم ذكية مستقلة لكل غرفة لخفض استهلاك الكهرباء.",
        ],
        otherMarketsTitle: "استكشف الأسواق الدولية الأخرى",
        viewCityGuide: "دليل المناخ والتكلفة",
    },
};

export async function generateMetadata({ params }: CountryPageProps): Promise<Metadata> {
    const { country: countrySlug } = await params;
    const locale = await getServerLocale();
    const country = getMarketCountry(countrySlug);

    if (!country) {
        return { title: "Concealed Ducted Air Conditioning & VRF Engineering — International Hubs | DuctedExpert" };
    }

    const countryName = country.name[locale] || country.name.en;
    const minPrice = Math.min(...country.cities.map(c => c.priceLow));
    const maxPrice = Math.max(...country.cities.map(c => c.priceHigh));

    let title = `Air Conditioning Installation in ${countryName}: Licensed HVAC Companies & Ducted AC | DuctedExpert`;
    let description = `Find licensed HVAC contractors and air conditioning installation companies in ${countryName}. Concealed ducted AC, VRF/VRV multi-zone systems, costs (${country.currency.symbol}${minPrice.toLocaleString()}-${country.currency.symbol}${maxPrice.toLocaleString()}), and ${country.grantName.en}.`;
    let keywords: string[] = [
        `air conditioning installation ${countryName}`,
        `HVAC contractors ${countryName}`,
        `HVAC companies ${countryName}`,
        `ducted air conditioning ${countryName}`,
        `heat pump installers ${countryName}`,
    ];

    if (locale === 'de') {
        title = `Klimaanlage Installation in ${countryName}: Klimatechnik Fachbetriebe & Kosten | DuctedExpert`;
        description = `Geprüfte Klimatechnik-Fachbetriebe, Kälteanlagenbauer und TGA-Ingenieurbüros in ${countryName}. Klimaanlage einbauen, Kanal-Klimaanlagen, Wärmepumpen & Richtpreise (${country.currency.symbol}${minPrice.toLocaleString()}-${country.currency.symbol}${maxPrice.toLocaleString()}).`;
        keywords = [
            `Klimaanlage Installation ${countryName}`,
            `Klimatechnik Fachbetrieb ${countryName}`,
            `Klimaanlage einbauen ${countryName}`,
            `Kanal-Klimaanlage ${countryName}`,
            `Wärmepumpe Installation ${countryName}`,
        ];
    } else if (locale === 'es') {
        title = `Instalación de Aire Acondicionado en ${countryName}: Empresas de Climatización | DuctedExpert`;
        description = `Contacte con empresas de climatización e instaladores autorizados de aire acondicionado por conductos, aerotermia y VRF en ${countryName}. Precios (${country.currency.symbol}${minPrice.toLocaleString()}-${country.currency.symbol}${maxPrice.toLocaleString()}) y ayudas.`;
        keywords = [
            `instalación de aire acondicionado ${countryName}`,
            `empresas de climatización ${countryName}`,
            `aire acondicionado por conductos ${countryName}`,
            `instaladores aire acondicionado ${countryName}`,
            `ingeniería HVAC ${countryName}`,
        ];
    } else if (locale === 'it') {
        title = `Installazione Aria Condizionata in ${countryName}: Imprese di Climatizzazione | DuctedExpert`;
        description = `Trova imprese e ditte di climatizzazione certificate F-Gas in ${countryName} per installazione aria condizionata, impianti canalizzati, pompe di calore e VRF (${country.currency.symbol}${minPrice.toLocaleString()}-${country.currency.symbol}${maxPrice.toLocaleString()}).`;
        keywords = [
            `installazione aria condizionata ${countryName}`,
            `imprese di climatizzazione ${countryName}`,
            `ditte climatizzazione ${countryName}`,
            `climatizzatore canalizzato ${countryName}`,
            `pompe di calore ${countryName}`,
        ];
    } else if (locale === 'fi') {
        title = `Ilmalämpöpumppu ja Ilmastointi Asennus (${countryName}): LVI-Yritykset | DuctedExpert`;
        description = `Sertifioidut LVI-yritykset ja urakoitsijat kohteessa ${countryName}: ilmalämpöpumppu asennus, ilmastointiasennus, kanavailmastointi ja hintataso (${country.currency.symbol}${minPrice.toLocaleString()}-${country.currency.symbol}${maxPrice.toLocaleString()}).`;
        keywords = [
            `ilmalämpöpumppu asennus ${countryName}`,
            `ilmastointi asennus ${countryName}`,
            `LVI-yritys ${countryName}`,
            `kanavailmastointi ${countryName}`,
            `lämpöpumppu urakoitsija ${countryName}`,
        ];
    } else if (locale === 'ar') {
        title = `شركات التكييف المركزي وتركيب تكييف كونسيلد في ${countryName} | DuctedExpert`;
        description = `تواصل مباشرة مع شركات التكييف المركزي ومقاولي تركيب التكييف المخفي (كونسيلد / دكت) وأنظمة VRF المعتمدين في ${countryName}. التكلفة (${minPrice.toLocaleString()}-${maxPrice.toLocaleString()} ${country.currency.symbol}) بدون عمولة.`;
        keywords = [
            `شركات التكييف في ${countryName}`,
            `تركيب تكييف مركزي ${countryName}`,
            `تكييف مخفي كونسيلد ${countryName}`,
            `مقاول تكييف دكت ${countryName}`,
            `أنظمة VRF ${countryName}`,
        ];
    }

    const canonicalUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}`;
    const allowedLocales = getMarketIndexableLocales(country);
    const countryPros = await getVerifiedCountryPros(country.code);
    const shouldIndex = allowedLocales.includes(locale) && countryPros.length > 0;

    const languages: Record<string, string> = {};
    for (const l of allowedLocales) {
        languages[l] = `https://www.ductedexpert.com/${l}/hvac/${country.slug}`;
    }
    languages['x-default'] = `https://www.ductedexpert.com/en/hvac/${country.slug}`;

    return {
        title,
        description,
        keywords,
        alternates: shouldIndex
            ? {
                  canonical: canonicalUrl,
                  languages,
              }
            : {
                  canonical: canonicalUrl,
              },
        openGraph: {
            title,
            description,
            url: canonicalUrl,
            siteName: "DuctedExpert",
            type: "website",
        },
        robots: {
            index: shouldIndex,
            follow: true,
        },
    };
}

export default async function CountryHvacHubPage({ params }: CountryPageProps) {
    const { country: countrySlug } = await params;
    const locale = await getServerLocale();
    const country = getMarketCountry(countrySlug);

    if (!country) {
        notFound();
    }

    const ui = COUNTRY_UI[locale] || COUNTRY_UI.en;
    const countryName = country.name[locale] || country.name.en;
    const primaryTerm = country.primaryTerm[locale] || country.primaryTerm.en;
    const grantTitle = country.grantName[locale] || country.grantName.en;
    const isRtl = locale === 'ar';

    const minPrice = Math.min(...country.cities.map(c => c.priceLow));
    const maxPrice = Math.max(...country.cities.map(c => c.priceHigh));

    // Strictly fetch ALL active verified pros located in THIS country so every pro profile receives direct crawlable links
    const countryPros = await getVerifiedCountryPros(country.code);

    const currentUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}`;

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": ui.home, "item": `https://www.ductedexpert.com/${locale}` },
            { "@type": "ListItem", "position": 2, "name": countryName, "item": currentUrl },
        ]
    };

    const serviceSchema = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": `${primaryTerm} — ${countryName}`,
        "serviceType": "Concealed Ducted Air Conditioning & VRF Central HVAC Engineering",
        "provider": {
            "@type": "Organization",
            "name": "DuctedExpert",
            "url": "https://www.ductedexpert.com"
        },
        "areaServed": {
            "@type": "Country",
            "name": countryName,
            "identifier": country.code
        }
    };

    return (
        <div className={`min-h-screen bg-slate-50 ${isRtl ? 'font-tajawal text-right' : 'text-left'}`}>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbSchema, serviceSchema]) }}
            />
            {countryPros.length > 0 && (
                <ItemListJsonLd
                    name={ui.verifiedProsTitle(countryName)}
                    description={`${primaryTerm} — ${countryName}`}
                    locale={locale}
                    items={countryPros.map((exp) => ({
                        name: exp.nom_entreprise,
                        slug: exp.slug,
                        city: exp.ville || undefined,
                        postalCode: exp.code_postal || undefined,
                        streetAddress: exp.adresse || undefined,
                        country: country.code,
                        image: exp.photos?.[0]?.photo_url || exp.logo_url || undefined,
                        telephone: exp.telephone || undefined,
                        lat: exp.lat ?? undefined,
                        lng: exp.lng ?? undefined,
                        expertTypes: [exp.expert_type],
                        isLabeled: exp.is_labeled,
                    }))}
                />
            )}

            {/* HERO */}
            <header className="relative bg-gradient-to-br from-[#1F2D3D] via-[#1a2533] to-[#0f1722] text-white pt-14 pb-20 px-6 overflow-hidden border-b border-slate-800">
                <div className="max-w-6xl mx-auto relative z-10 space-y-6">
                    <nav className={`flex items-center gap-2 text-xs text-slate-400 ${isRtl ? 'flex-row-reverse justify-end' : ''}`}>
                        <Link href={withLocalePath('/', locale)} className="hover:text-white transition-colors">{ui.home}</Link>
                        <span>/</span>
                        <Link href={getLocalizedUrl('findInstaller', locale)} className="hover:text-white transition-colors">{ui.directoryLabel}</Link>
                        <span>/</span>
                        <span className="text-[#D59B2B] font-bold">{countryName}</span>
                    </nav>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-full text-xs font-bold text-amber-300 uppercase tracking-wider">
                        <MapPin className="w-3.5 h-3.5 text-[#D59B2B]" />
                        <span>{countryName} ({country.code}) • {country.cities.length} {locale === 'ar' ? 'مدن رئيسية' : 'Regional Hubs'}</span>
                    </div>

                    <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white max-w-4xl">
                        {primaryTerm} — <span className="text-[#D59B2B]">{countryName}</span>
                    </h1>

                    <p className="text-slate-300 text-base md:text-lg max-w-3xl leading-relaxed">
                        {grantTitle} ({country.grantAmount})
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 font-bold text-sm">
                            <Sparkles className="w-4 h-4" />
                            <span>{ui.grantPrefix}: {country.grantAmount}</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-[#D59B2B]/10 border border-[#D59B2B]/30 rounded-xl text-[#D59B2B] font-bold text-sm">
                            <DollarSign className="w-4 h-4" />
                            <span>{ui.rangePrefix}: {country.currency.symbol}{minPrice.toLocaleString()} – {country.currency.symbol}{maxPrice.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="pt-4">
                        <ContactWizard
                            triggerButton={
                                <Button size="lg" className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-14 px-8 text-base shadow-xl">
                                    {ui.quoteBtn}
                                    <ArrowRight className={`ml-2 w-5 h-5 ${isRtl ? 'rotate-180 mr-2 ml-0' : ''}`} />
                                </Button>
                            }
                        />
                        <p className="text-xs text-slate-400 mt-2">{ui.quoteSub}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-6 py-14 space-y-16">
                {/* CITIES GRID */}
                <section className="space-y-6">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                            {ui.citiesSectionTitle(countryName)}
                        </h2>
                        <p className="text-sm text-slate-600 mt-1.5">{ui.citiesSectionSub}</p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {country.cities.map((city) => {
                            const displayCity = getCityDisplayName(city, locale);
                            return (
                                <Link
                                    key={city.slug}
                                    href={withLocalePath(`/hvac/${country.slug}/${city.slug}`, locale)}
                                    className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#D59B2B] hover:shadow-md transition-all group flex flex-col justify-between space-y-4"
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="text-lg font-bold text-[#1F2D3D] group-hover:text-[#D59B2B] transition-colors">
                                                {displayCity}
                                            </h3>
                                            {city.region && (
                                                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                                    {city.region}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-slate-500">
                                            <span className="inline-flex items-center gap-1">
                                                <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                                                {city.winterLowC}°C / {city.summerHighC}°C
                                            </span>
                                            <span className="font-semibold text-slate-700">
                                                {country.currency.symbol}{city.priceLow.toLocaleString()}–{country.currency.symbol}{city.priceHigh.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#D59B2B]">
                                        <span>{ui.viewCityGuide}</span>
                                        <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* VERIFIED PROS OR HONEST ONBOARDING BLOCK (ZERO FRENCH FALLBACK!) */}
                {countryPros.length > 0 ? (
                    <section className="space-y-6">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                            {ui.verifiedProsTitle(countryName)}
                        </h2>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {countryPros.map((pro) => {
                                const proLocale = resolveProNativeLocale(pro.pays);
                                const cleanZip = sanitizePostalCode(pro.code_postal);
                                const techList = (pro.technologies || []).slice(0, 3).map((t) => translateTerm(t.value, locale));
                                return (
                                    <Link
                                        key={pro.id}
                                        href={withLocalePath(`/pro/${pro.slug}`, proLocale)}
                                        className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#D59B2B] hover:shadow-md transition-all group flex flex-col justify-between gap-3"
                                    >
                                        <div>
                                            <h3 className="font-bold text-slate-900 group-hover:text-[#D59B2B] transition-colors">
                                                {pro.nom_entreprise}
                                            </h3>
                                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1.5">
                                                <MapPin className="w-3.5 h-3.5 text-[#D59B2B]" /> {pro.ville}{cleanZip ? ` (${cleanZip})` : ''}, {countryName}
                                            </p>
                                            <p className="text-[11px] font-semibold text-[#B88622] mt-2">
                                                {translateTerm(pro.expert_type, locale)}
                                            </p>
                                        </div>
                                        {techList.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                                                {techList.map((tech, idx) => (
                                                    <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                ) : (
                    <section className="bg-white rounded-3xl border border-slate-200/90 p-8 md:p-10 shadow-sm">
                        <div className="max-w-3xl space-y-4">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-[#D59B2B] border border-amber-200 text-xs font-bold uppercase tracking-wider">
                                <Shield className="w-3.5 h-3.5" /> {ui.onboardingBadge}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D]">
                                {ui.onboardingTitle(countryName)}
                            </h2>
                            <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                                {ui.onboardingDesc(countryName)}
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2">
                                <ContactWizard
                                    triggerButton={
                                        <Button className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-11 px-6">
                                            {ui.quoteBtn}
                                        </Button>
                                    }
                                />
                                <Link href={withLocalePath('/inscription', locale)}>
                                    <Button variant="outline" className="border-slate-300 text-[#1F2D3D] hover:border-[#D59B2B] font-semibold h-11 px-6">
                                        <Wrench className="w-4 h-4 mr-2 text-[#D59B2B]" />
                                        {ui.applyProBtn}
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </section>
                )}

                {/* ENGINEERING STANDARDS */}
                <section className="bg-[#1F2D3D] text-white rounded-3xl p-8 md:p-10 space-y-6">
                    <div className="flex items-center gap-3">
                        <Award className="w-6 h-6 text-[#D59B2B]" />
                        <h2 className="text-2xl font-bold">{ui.engineeringTitle(countryName)}</h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                        {ui.engineeringBullets.map((bullet, idx) => (
                            <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-start gap-3">
                                <CheckCircle2 className="w-5 h-5 text-[#D59B2B] shrink-0 mt-0.5" />
                                <p className="text-sm text-slate-200 leading-relaxed">{bullet}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* CROSS-COUNTRY INTERNAL LINKING */}
                <section className="space-y-4 pt-6 border-t border-slate-200">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                        {ui.otherMarketsTitle}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {INTERNATIONAL_MARKETS.map((m) => {
                            const targetLoc = (getMarketIndexableLocales(m).includes(locale) ? locale : 'en') as Locale;
                            return (
                                <Link
                                    key={m.slug}
                                    href={withLocalePath(`/hvac/${m.slug}`, targetLoc)}
                                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                                        m.slug === country.slug
                                            ? 'bg-[#1F2D3D] text-white shadow-xs'
                                            : 'bg-white border border-slate-200 text-slate-700 hover:border-[#D59B2B] hover:text-[#D59B2B]'
                                    }`}
                                >
                                    {m.name[locale] || m.name.en}
                                </Link>
                            );
                        })}
                    </div>
                </section>
            </main>
        </div>
    );
}
