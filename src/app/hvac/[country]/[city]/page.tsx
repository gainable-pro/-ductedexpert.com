import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getServerLocale } from '@/lib/server-locale';
import { Locale, withLocalePath } from '@/lib/i18n';
import { getMarketCity, getCityDisplayName, getCityGrantInfo, getMarketIndexableLocales } from '@/data/international-markets';
import { prisma, withDbRetry } from '@/lib/prisma';
import {
    MapPin,
    Shield,
    Thermometer,
    ArrowRight,
    HelpCircle,
    Sparkles,
    DollarSign,
    Award,
    Wrench
} from 'lucide-react';
import { ContactWizard } from '@/components/features/contact/contact-wizard';
import { Button } from '@/components/ui/button';
import { ItemListJsonLd, normalizeCountryIso } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

interface PageProps {
    params: Promise<{
        country: string;
        city: string;
    }>;
}

async function fetchVerifiedCityPros(countryCode: string, countryNameEn: string, cityNameEn: string) {
    try {
        const raw = await withDbRetry(() =>
            prisma.expert.findMany({
                where: {
                    status: 'active',
                    slug: { notIn: ['gainable-fr', 'redaction-gainable', 'bureau-etude-gainable'] },
                    ville: { contains: cityNameEn, mode: 'insensitive' },
                    OR: [
                        { pays: { equals: countryNameEn, mode: 'insensitive' } },
                        { pays: { equals: countryCode, mode: 'insensitive' } },
                    ],
                },
                take: 8,
                select: {
                    id: true,
                    slug: true,
                    nom_entreprise: true,
                    ville: true,
                    code_postal: true,
                    adresse: true,
                    pays: true,
                    lat: true,
                    lng: true,
                    telephone: true,
                    logo_url: true,
                    is_labeled: true,
                    expert_type: true,
                    photos: { take: 1, select: { photo_url: true } },
                },
            })
        );
        return raw.filter(
            (p) =>
                p.expert_type !== 'diagnostics_dpe' &&
                normalizeCountryIso(p.pays, 'FR') === countryCode &&
                normalizeCountryIso(p.pays, 'FR') !== 'FR'
        );
    } catch {
        return [];
    }
}

const UI_TEXT: Record<Locale, {
    home: string;
    grantBadgePrefix: string;
    estCostTitle: string;
    freeQuoteBtn: string;
    freeQuoteDesc: string;
    zeroCommissionTitle: string;
    zeroCommissionDesc: string;
    zeroSpamTitle: string;
    zeroSpamDesc: string;
    certifiedProsTitle: string;
    certifiedProsDesc: string;
    costMatrixTitle: string;
    aptType: string;
    aptSpec: string;
    houseType: string;
    houseSpec: string;
    villaType: string;
    villaSpec: string;
    mostPopular: string;
    climateTitle: string;
    summerPeak: string;
    summerSpec: string;
    winterLow: string;
    winterSpec: string;
    grantCardLabel: string;
    onboardingBadge: string;
    onboardingTitle: (city: string, country: string) => string;
    onboardingDesc: (city: string, country: string) => string;
    applyProBtn: string;
    faqTitle: string;
    nearbyCities: string;
    viewProfile: string;
}> = {
    en: {
        home: "Home",
        grantBadgePrefix: "Regional Incentive",
        estCostTitle: "Turnkey Engineering & Installation",
        freeQuoteBtn: "Request Direct Project Quote",
        freeQuoteDesc: "0% commission • Licensed HVAC Contractors • Zero lead resale",
        zeroCommissionTitle: "0% Commission Platform",
        zeroCommissionDesc: "Contractors retain 100% of their project fee. Property owners receive transparent pricing without lead-broker markups.",
        zeroSpamTitle: "Zero Lead Resale",
        zeroSpamDesc: "Your architectural plans and contact details are never auctioned to competing call centers.",
        certifiedProsTitle: "Licensed & Insured HVAC Engineers",
        certifiedProsDesc: "Every listed specialist is audited for trade registration, F-Gas / EPA refrigerant certification, and HVAC liability coverage.",
        costMatrixTitle: "Concealed Ducted & VRF Turnkey Cost Benchmark",
        aptType: "2–3 Bedroom Apartment (60–85 m²)",
        aptSpec: "Slim ceiling plenum fan coil, inverter outdoor condenser, linear architectural slot diffusers.",
        houseType: "Single-Family Residence (100–150 m²)",
        houseSpec: "Multi-zone damper balancing, acoustic plenum attenuation < 21 dB(A), room-by-room smart thermostats.",
        villaType: "Large Villa / Penthouse (180+ m²)",
        villaSpec: "Central VRF/VRV variable-capacity system, motorized zone dampers per room, BMS / home automation.",
        mostPopular: "Most Popular",
        climateTitle: "Thermal Design Temperatures & Rebates",
        summerPeak: "Summer Cooling Design Peak",
        summerSpec: "Engineered sensible & latent cooling capacity with balanced static pressure.",
        winterLow: "Winter Heating Design Low",
        winterSpec: "Variable-speed inverter defrost logic maintaining high SCOP in cold weather.",
        grantCardLabel: "Applicable Incentive Program",
        onboardingBadge: "Contractor Accreditation Open",
        onboardingTitle: (city, country) => `Verified Contractor Onboarding Open in ${city}, ${country}`,
        onboardingDesc: (city, country) => `We never display unverified or out-of-country listings. Submit your project brief to request a tailored match in ${city}, or apply for Verified Expert accreditation if you are a licensed HVAC contractor serving ${city}.`,
        applyProBtn: "Register as Licensed HVAC Contractor",
        faqTitle: "Technical & Cost Questions",
        nearbyCities: "Other Metropolitan HVAC Guides in",
        viewProfile: "View Profile",
    },
    de: {
        home: "Startseite",
        grantBadgePrefix: "Regionale Förderung",
        estCostTitle: "Richtpreis Schlüsselfertig",
        freeQuoteBtn: "Direktes Projektangebot anfordern",
        freeQuoteDesc: "0 % Provision • Zertifizierte Kälteanlagenbauer • Kein Lead-Verkauf",
        zeroCommissionTitle: "0 % Provisionsfreie Plattform",
        zeroCommissionDesc: "Fachbetriebe behalten 100 % ihres Honorars. Sie zahlen keinerlei Vermittler- oder Makleraufschläge.",
        zeroSpamTitle: "Kein Weiterverkauf Ihrer Daten",
        zeroSpamDesc: "Ihre Projektunterlagen werden nicht an fünf konkurrierende Portale weiterverkauft.",
        certifiedProsTitle: "Zertifizierte Kälte-Klima-Meisterbetriebe",
        certifiedProsDesc: "Dokumentenprüfung von Kälteschein (ChemKlimaschutzV / F-Gase), Handelsregister und Betriebshaftpflicht.",
        costMatrixTitle: "Richtpreise für Kanal-Klimaanlagen & VRF-Systeme",
        aptType: "2–3-Zimmer-Wohnung (60–85 m²)",
        aptSpec: "Flaches Zwischendecken-Kanalgerät, Inverter-Außeneinheit und dezente Schlitzdurchlässe.",
        houseType: "Einfamilienhaus (100–150 m²)",
        houseSpec: "Einzelraum-Zonenregelung, Schalldämmplenum < 21 dB(A) und smarte Raumthermostate.",
        villaType: "Stadtvilla / Penthouse (180+ m²)",
        villaSpec: "VRF/VRV-Mehrleitersystem, motorisierte Zonenklappen pro Raum und KNX-Gebäudeautomation.",
        mostPopular: "Häufigste Wahl",
        climateTitle: "Auslegungstemperaturen & Förderung",
        summerPeak: "Sommer-Kühllastspitze",
        summerSpec: "Präzise Kühllast- und Entfeuchtungsauslegung nach VDI 2078.",
        winterLow: "Winter-Normaußentemperatur",
        winterSpec: "Inverter-Wärmepumpentechnik mit hohem SCOP auch bei Minusgraden.",
        grantCardLabel: "Förder- & Effizienzprogramm",
        onboardingBadge: "Fachbetriebs-Akkreditierung geöffnet",
        onboardingTitle: (city, country) => `Akkreditierung für geprüfte Fachbetriebe in ${city} (${country}) geöffnet`,
        onboardingDesc: (city, country) => `Wir zeigen keine ungeprüften oder ausländischen Ersatzprofile an. Reichen Sie Ihr Projekt in ${city} direkt ein oder bewerben Sie sich als zertifizierter Kälte-Klima-Fachbetrieb.`,
        applyProBtn: "Als Fachbetrieb registrieren",
        faqTitle: "Technik- & Kostenfragen",
        nearbyCities: "Weitere Städte in",
        viewProfile: "Profil ansehen",
    },
    es: {
        home: "Inicio",
        grantBadgePrefix: "Incentivo Regional",
        estCostTitle: "Instalación Llave en Mano",
        freeQuoteBtn: "Solicitar Presupuesto Directo",
        freeQuoteDesc: "0 % comisión • Instaladores Habilitados HVAC • Sin reventa de datos",
        zeroCommissionTitle: "Plataforma 0 % Comisión",
        zeroCommissionDesc: "Los instaladores conservan el 100 % de su presupuesto, sin recargos de intermediarios.",
        zeroSpamTitle: "Sin Reventa de Contactos",
        zeroSpamDesc: "Sus datos nunca se subastan entre múltiples empresas ni centros de llamadas.",
        certifiedProsTitle: "Empresas Habilitadas y Aseguradas",
        certifiedProsDesc: "Verificación documental de habilitación térmica, gases fluorados y seguro de responsabilidad civil.",
        costMatrixTitle: "Precios Orientativos de Climatización por Conductos",
        aptType: "Piso de 2–3 Dormitorios (60–85 m²)",
        aptSpec: "Unidad interior de baja silueta en falso techo, condensadora inverter y difusores lineales.",
        houseType: "Vivienda Unifamiliar (100–150 m²)",
        houseSpec: "Zonificación por estancia, aislamiento acústico < 21 dB(A) y termostatos inteligentes.",
        villaType: "Chalet / Ático Premium (180+ m²)",
        villaSpec: "Sistema central VRF/VRV, compuertas motorizadas por habitación e integración domótica.",
        mostPopular: "Más Solicitado",
        climateTitle: "Temperaturas de Diseño e Incentivos",
        summerPeak: "Pico Térmico de Verano",
        summerSpec: "Cálculo de carga sensible y latente con presión estática equilibrada.",
        winterLow: "Mínima de Diseño Invernal",
        winterSpec: "Tecnología inverter de alto SCOP con gestión inteligente de desescarche.",
        grantCardLabel: "Programa de Eficiencia / Ayuda",
        onboardingBadge: "Acreditación Abierta",
        onboardingTitle: (city, country) => `Acreditación Abierta para Instaladores Habilitados en ${city} (${country})`,
        onboardingDesc: (city, country) => `No mostramos empresas no verificadas ni de otros países. Solicite presupuesto directo para su obra en ${city} o registre su empresa instaladora habilitada.`,
        applyProBtn: "Registrar Empresa Instaladora",
        faqTitle: "Preguntas Técnicas y de Costes",
        nearbyCities: "Otras Ciudades en",
        viewProfile: "Ver ficha",
    },
    it: {
        home: "Home",
        grantBadgePrefix: "Incentivo / Detrazione",
        estCostTitle: "Installazione Chiavi in Mano",
        freeQuoteBtn: "Richiedi Preventivo Diretto",
        freeQuoteDesc: "0 % commissioni • Installatori Qualificati F-Gas • Nessuna rivendita dati",
        zeroCommissionTitle: "Piattaforma Zero Commissioni",
        zeroCommissionDesc: "Le imprese mantengono il 100 % del compenso, senza rincari di intermediazione sul preventivo.",
        zeroSpamTitle: "Zero Rivendita di Lead",
        zeroSpamDesc: "La tua richiesta non viene mai ceduta a call center o portali multipli.",
        certifiedProsTitle: "Tecnici Abilitati F-Gas & DM 37/08",
        certifiedProsDesc: "Verifica documentale di visura camerale, patentino F-Gas e polizza RCT professionale.",
        costMatrixTitle: "Stima Costi Climatizzazione Canalizzata e VRF",
        aptType: "Appartamento 2–3 Locali (60–85 m²)",
        aptSpec: "Unità canalizzata ribassata a controsoffitto, motore inverter e bocchette lineari.",
        houseType: " Abitazione Indipendente (100–150 m²)",
        houseSpec: "Controllo multizona, plenum fonoassorbenti < 21 dB(A) e cronotermostati smart.",
        villaType: "Villa / Attico di Pregio (180+ m²)",
        villaSpec: "Impianto VRF/VRV multizona, serrande motorizzate per ambiente e integrazione domotica.",
        mostPopular: "Più Richiesto",
        climateTitle: "Dati Climatici di Progetto e Incentivi",
        summerPeak: "Picco Estivo di Progetto",
        summerSpec: "Dimensionamento carichi sensibili e latenti con prevalenza statica bilanciata.",
        winterLow: "Minima Invernale di Progetto",
        winterSpec: "Pompa di calore inverter ad alto SCOP anche con temperature rigide.",
        grantCardLabel: "Incentivo / Agevolazione Applicabile",
        onboardingBadge: "Accreditamento Aperto",
        onboardingTitle: (city, country) => `Accreditamento Aperto per Installatori Qualificati a ${city} (${country})`,
        onboardingDesc: (city, country) => `Non mostriamo profili esteri o non verificati. Invia i dettagli del tuo progetto a ${city} oppure candidati come installatore o studio termotecnico qualificato.`,
        applyProBtn: "Candidati come Professionista HVAC",
        faqTitle: "Domande Tecniche e Costi",
        nearbyCities: "Altre Città in",
        viewProfile: "Vedi profilo",
    },
    fi: {
        home: "Etusivu",
        grantBadgePrefix: "Alueellinen Energiatuki",
        estCostTitle: "Avaimet Käteen -Kustannusarvio",
        freeQuoteBtn: "Pyydä Suora Projektitarjous",
        freeQuoteDesc: "0 % provisio • Sertifioidut LVI-Urakoitsijat • Ei liidien jälleenmyyntiä",
        zeroCommissionTitle: "0 % Välityspalkkioton Alusta",
        zeroCommissionDesc: "Urakoitsijat pitävät 100 % palkkiostaan ilman välikäsien hintalisää.",
        zeroSpamTitle: "Ei Tietojen Jälleenmyyntiä",
        zeroSpamDesc: "Yhteystietojasi ei koskaan huutokaupata useille puhelinmyyjille.",
        certifiedProsTitle: "Tukes-Sertifioidut Ammattilaiset",
        certifiedProsDesc: "Tarkastamme yrityksen rekisteröinnin, kylmäaineluvat ja voimassa olevan vastuuvakuutuksen.",
        costMatrixTitle: "Kanavailmastoinnin ja VRF-Järjestelmien Hintataso",
        aptType: "2–3 Huoneen Asunto (60–85 m²)",
        aptSpec: "Matala alakattoon piilotettu kanavayksikkö, invertteriulkoyksikkö ja linjasäleiköt.",
        houseType: "Omakotitalo (100–150 m²)",
        houseSpec: "Huonekohtainen vyöhykesäätö, äänenvaimennus < 21 dB(A) ja älytermostaatit.",
        villaType: "Suuri Kivitalo / Huvila (180+ m²)",
        villaSpec: "VRF/VRV-monivyöhykejärjestelmä, moottoroidut säätöpellit huoneittain ja taloautomaatio.",
        mostPopular: "Suosituin",
        climateTitle: "Mitoituslämpötilat ja Energiatuet",
        summerPeak: "Kesän Mitoituslämpötila",
        summerSpec: "Tarkka jäähdytys- ja kosteudenpoistotehon kanavamitoitus.",
        winterLow: "Talven Mitoituslämpötila",
        winterSpec: "Korkean SCOP-hyötysuhteen pakkasinvertteritekniikka.",
        grantCardLabel: "Soveltuva Tuki / Vähennys",
        onboardingBadge: "Urakoitsijahaku Avoinna",
        onboardingTitle: (city, country) => `Varmennettujen LVI-Urakoitsijoiden Haku Avoinna: ${city} (${country})`,
        onboardingDesc: (city, country) => `Emme näytä ulkomaisia tai tarkastamattomia täyteprofiileja. Jätä suora tarjouspyyntö kohteeseen ${city} tai hae verkoston sertifioiduksi urakoitsijaksi.`,
        applyProBtn: "Hae Sertifioiduksi LVI-Urakoitsijaksi",
        faqTitle: "Tekniset ja Hintakysymykset",
        nearbyCities: "Muut Kaupungit —",
        viewProfile: "Katso profiili",
    },
    ar: {
        home: "الرئيسية",
        grantBadgePrefix: "معايير وبرامج الكفاءة",
        estCostTitle: "التكلفة التقديرية للتنفيذ المتكامل",
        freeQuoteBtn: "طلب عرض سعر هندسي مباشر",
        freeQuoteDesc: "0% عمولة • مقاولون ومهندسو تكييف معتمدون • بدون بيع بياناتك لوسطاء",
        zeroCommissionTitle: "منصة بدون أي عمولات (0%)",
        zeroCommissionDesc: "يحصل مقاول التكييف على 100% من قيمة عقده دون أي هوامش سمسرة ترفع التكلفة على المالك.",
        zeroSpamTitle: "خصوصية تامة بدون إعادة بيع الطلبات",
        zeroSpamDesc: "لا نبيع رقم هاتفك أو مخططات مشروعك لشركات متعددة أو مراكز اتصال.",
        certifiedProsTitle: "مقاولو تكييف ومكاتب هندسية مرخصة",
        certifiedProsDesc: "ندقق السجل التجاري والتأمين المهني وكفاءة تنفيذ أنظمة الدكت والـ VRF لكل شركة معتمدة.",
        costMatrixTitle: "دليل تكلفة أنظمة التكييف المخفي (كونسيلد / دكت) وVRF",
        aptType: "شقة 2–3 غرف نوم (60–85 م²)",
        aptSpec: "وحدة داخلية مخفية بالأسقف المستعارة، ضاغط إنفرتر خارجي، وجريلات خطية معمارية.",
        houseType: "منزل أو فيلا متوسطة (100–150 م²)",
        houseSpec: "تحكم متعدد المناطق، عزل صوتي لصناديق الهواء أقل من 21 ديسيبل، وثرموستات ذكي لكل غرفة.",
        villaType: "فيلا فاخرة أو بنتهاوس (180+ م²)",
        villaSpec: "منظومة تكييف مركزي VRF/VRV، دمبرات آلية مستقلة لكل غرفة، وربط مع أنظمة البيت الذكي.",
        mostPopular: "الأكثر طلباً",
        climateTitle: "درجات الحرارة التصميمية ومعايير كفاءة الطاقة",
        summerPeak: "ذروة الحمل الحراري صيفاً",
        summerSpec: "تصميم دقيق للأحمال المحسوسة والكامنة وضبط الضغط الاستاتيكي لمجاري الهواء.",
        winterLow: "درجة التصميم الشتوية",
        winterSpec: "تقنية إنفرتر عالية الكفاءة توفر تدفئة وتبريداً مستقرين على مدار العام.",
        grantCardLabel: "البرنامج / المعيار المعتمد محلياً",
        onboardingBadge: "باب اعتماد المقاولين مفتوح",
        onboardingTitle: (city, country) => `باب اعتماد مقاولي التكييف المخفي مفتوح في ${city} (${country})`,
        onboardingDesc: (city, country) => `نحن لا نعرض شركات غير معتمدة أو من خارج الدولة. أرسل تفاصيل مشروعك في ${city} للحصول على عرض سعر مخصص، أو سجل شركتك إذا كنت مقاول تكييف مرخصاً في ${city}.`,
        applyProBtn: "تسجيل شركة تكييف معتمدة",
        faqTitle: "الأسئلة الفنية وتفاصيل التكلفة",
        nearbyCities: "مدن رئيسية أخرى في",
        viewProfile: "عرض الملف",
    },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { country: countrySlug, city: citySlug } = await params;
    const locale = await getServerLocale();
    const market = getMarketCity(countrySlug, citySlug);

    if (!market) {
        return {
            title: "Concealed Ducted Air Conditioning & VRF Engineering | DuctedExpert",
            robots: { index: false, follow: true },
        };
    }

    const { country, city } = market;
    const countryName = country.name[locale] || country.name.en;
    const displayCity = getCityDisplayName(city, locale);
    const grantInfo = getCityGrantInfo(country, city, locale);

    // Quality Gate: only index city subpages when verified local pros exist in DB; otherwise noindex,follow while Country Hub ranks
    const localPros = await fetchVerifiedCityPros(country.code, country.name.en, city.name);
    const hasVerifiedLocalPros = localPros.length > 0;

    let title = `Concealed Ducted Air Conditioning in ${displayCity} — VRF Design & Costs | DuctedExpert`;
    let description = `Central ducted HVAC sizing, VRF/VRV multi-zone installation costs (${country.currency.symbol}${city.priceLow.toLocaleString()}–${country.currency.symbol}${city.priceHigh.toLocaleString()}), and ${grantInfo.title} (${grantInfo.amount}) in ${displayCity}, ${countryName}.`;

    if (locale === 'ar') {
        title = `التكييف المخفي (كونسيلد / دكت) في ${displayCity} — هندسة VRF والتكلفة | DuctedExpert`;
        description = `تصميم وتنفيذ التكييف المركزي المخفي وأنظمة VRF في ${displayCity} (${countryName}). التكلفة التقديرية ${city.priceLow.toLocaleString()}–${city.priceHigh.toLocaleString()} ${country.currency.symbol} وفق ${grantInfo.title}.`;
    } else if (locale === 'de') {
        title = `Kanal-Klimaanlage & VRF-Klimatechnik in ${displayCity} — TGA-Planung & Kosten | DuctedExpert`;
        description = `Verdeckte Kanal-Klimaanlagen, VRF-Zonensysteme und Richtpreise (${country.currency.symbol}${city.priceLow.toLocaleString()}–${country.currency.symbol}${city.priceHigh.toLocaleString()}) inklusive ${grantInfo.title} in ${displayCity}.`;
    } else if (locale === 'es') {
        title = `Aire Acondicionado por Conductos en ${displayCity} — Ingeniería VRF y Precios | DuctedExpert`;
        description = `Climatización invisible zonificada e ingeniería HVAC en ${displayCity} (${countryName}). Coste llave en mano ${country.currency.symbol}${city.priceLow.toLocaleString()}–${country.currency.symbol}${city.priceHigh.toLocaleString()} y ${grantInfo.title}.`;
    } else if (locale === 'it') {
        title = `Climatizzazione Canalizzata Invisibile a ${displayCity} — Sistemi VRF e Costi | DuctedExpert`;
        description = `Progettazione termotecnica e impianti HVAC multi-zona VRF a ${displayCity}. Prezzi chiavi in mano ${country.currency.symbol}${city.priceLow.toLocaleString()}–${country.currency.symbol}${city.priceHigh.toLocaleString()} e ${grantInfo.title}.`;
    } else if (locale === 'fi') {
        title = `Kanavailmastointi & LVI-Suunnittelu ${displayCity} — VRF-Järjestelmät ja Hinnat | DuctedExpert`;
        description = `Piilotetut kanavailmastointi- ja lämpöpumppujärjestelmät kohteessa ${displayCity} (${countryName}). Hinta-arvio ${country.currency.symbol}${city.priceLow.toLocaleString()}–${country.currency.symbol}${city.priceHigh.toLocaleString()} sekä ${grantInfo.title}.`;
    }

    const canonicalUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}/${city.slug}`;
    const allowedLocales = getMarketIndexableLocales(country);
    const shouldIndex = hasVerifiedLocalPros && allowedLocales.includes(locale);

    const languages: Record<string, string> = {};
    for (const l of allowedLocales) {
        languages[l] = `https://www.ductedexpert.com/${l}/hvac/${country.slug}/${city.slug}`;
    }
    languages['x-default'] = `https://www.ductedexpert.com/en/hvac/${country.slug}/${city.slug}`;

    return {
        title,
        description,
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

export default async function CityHvacPage({ params }: PageProps) {
    const { country: countrySlug, city: citySlug } = await params;
    const locale = await getServerLocale();
    const market = getMarketCity(countrySlug, citySlug);

    if (!market) {
        notFound();
    }

    const { country, city } = market;
    const t = UI_TEXT[locale] || UI_TEXT.en;
    const countryName = country.name[locale] || country.name.en;
    const displayCity = getCityDisplayName(city, locale);
    const primaryTerm = country.primaryTerm[locale] || country.primaryTerm.en;
    const grantInfo = getCityGrantInfo(country, city, locale);
    const buildingTip =
        city.buildingTypeTip[locale] ||
        city.buildingTypeTip.en ||
        city.buildingTypeTip[country.defaultLocale] ||
        "";

    // Strictly fetch verified pros in THIS country and city — ZERO French backfill!
    const localPros = await fetchVerifiedCityPros(country.code, country.name.en, city.name);

    const isRtl = locale === 'ar';
    const countryHubUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}`;
    const currentUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}/${city.slug}`;

    // Valid BreadcrumbList (Level 2 resolves to HTTP 200 Country Hub!) & clean Service schema (no retired FAQPage, no fake AggregateRating)
    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": t.home, "item": `https://www.ductedexpert.com/${locale}` },
            { "@type": "ListItem", "position": 2, "name": countryName, "item": countryHubUrl },
            { "@type": "ListItem", "position": 3, "name": displayCity, "item": currentUrl }
        ]
    };

    const serviceSchema = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": `${primaryTerm} — ${displayCity}`,
        "serviceType": "Concealed Ducted Air Conditioning & VRF Central HVAC Installation",
        "provider": {
            "@type": "Organization",
            "name": "DuctedExpert",
            "url": "https://www.ductedexpert.com"
        },
        "areaServed": {
            "@type": "City",
            "name": displayCity,
            "containedInPlace": {
                "@type": "Country",
                "name": countryName
            }
        }
    };

    return (
        <div className={`min-h-screen bg-slate-50 ${isRtl ? 'font-tajawal text-right' : 'text-left'}`}>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbSchema, serviceSchema]) }}
            />
            {localPros.length > 0 && (
                <ItemListJsonLd
                    name={`${primaryTerm} — ${displayCity}`}
                    description={`Licensed concealed ducted HVAC and VRF specialists serving ${displayCity}, ${countryName}.`}
                    locale={locale}
                    items={localPros.map((exp) => ({
                        name: exp.nom_entreprise,
                        slug: exp.slug,
                        city: exp.ville,
                        postalCode: exp.code_postal,
                        streetAddress: exp.adresse,
                        country: country.code,
                        image: exp.photos?.[0]?.photo_url || exp.logo_url || undefined,
                        telephone: exp.telephone,
                        lat: exp.lat,
                        lng: exp.lng,
                        expertTypes: [exp.expert_type],
                        isLabeled: exp.is_labeled,
                    }))}
                />
            )}

            {/* HERO SECTION */}
            <header className="relative bg-gradient-to-br from-[#1F2D3D] via-[#1a2533] to-[#0f1722] text-white pt-14 pb-20 px-6 overflow-hidden border-b border-slate-800">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#D59B2B]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

                <div className="max-w-6xl mx-auto relative z-10 space-y-6">
                    {/* Breadcrumbs */}
                    <nav className={`flex items-center gap-2 text-xs text-slate-400 ${isRtl ? 'flex-row-reverse justify-end' : ''}`}>
                        <Link href={withLocalePath('/', locale)} className="hover:text-white transition-colors">{t.home}</Link>
                        <span>/</span>
                        <Link href={withLocalePath(`/hvac/${country.slug}`, locale)} className="text-slate-300 hover:text-white transition-colors">
                            {countryName}
                        </Link>
                        <span>/</span>
                        <span className="text-[#D59B2B] font-bold">{displayCity}</span>
                    </nav>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-full text-xs font-bold text-amber-300 uppercase tracking-wider">
                        <MapPin className="w-3.5 h-3.5 text-[#D59B2B]" />
                        <span>{displayCity}{city.region ? ` (${city.region})` : ''} • {countryName}</span>
                    </div>

                    <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white max-w-4xl">
                        {locale === 'ar' ? (
                            <>أنظمة التكييف المخفي (كونسيلد / دكت) وهندسة VRF في <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'de' ? (
                            <>Kanal-Klimaanlage & Verdeckte VRF-Klimatechnik in <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'es' ? (
                            <>Aire Acondicionado por Conductos e Ingeniería VRF en <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'it' ? (
                            <>Climatizzazione Canalizzata Invisibile e Sistemi VRF a <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'fi' ? (
                            <>Kanavailmastointi ja Piilotetut Lämpöpumppujärjestelmät — <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : (
                            <>{primaryTerm} in <span className="text-[#D59B2B]">{displayCity}</span></>
                        )}
                    </h1>

                    <p className="text-slate-300 text-base md:text-lg max-w-3xl leading-relaxed">
                        {buildingTip}
                    </p>

                    {/* Key Metric Badges */}
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 font-bold text-sm">
                            <Sparkles className="w-4 h-4" />
                            <span>{t.grantBadgePrefix}: {grantInfo.amount}</span>
                        </div>

                        <div className="flex items-center gap-2 px-4 py-2 bg-[#D59B2B]/10 border border-[#D59B2B]/30 rounded-xl text-[#D59B2B] font-bold text-sm">
                            <DollarSign className="w-4 h-4" />
                            <span>{t.estCostTitle}: {country.currency.symbol}{city.priceLow.toLocaleString()} – {country.currency.symbol}{city.priceHigh.toLocaleString()}</span>
                        </div>
                    </div>

                    {/* Hero CTA Button */}
                    <div className="pt-4">
                        <ContactWizard
                            triggerButton={
                                <Button size="lg" className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-14 px-8 text-base shadow-xl">
                                    {t.freeQuoteBtn}
                                    <ArrowRight className={`ml-2 w-5 h-5 ${isRtl ? 'rotate-180 mr-2 ml-0' : ''}`} />
                                </Button>
                            }
                        />
                        <p className="text-xs text-slate-400 mt-2">{t.freeQuoteDesc}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-6 py-14 space-y-16">
                {/* 3 PILLARS */}
                <section className="grid md:grid-cols-3 gap-6">
                    <div className="bg-white p-7 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <div className="w-12 h-12 bg-amber-50 text-[#D59B2B] rounded-xl flex items-center justify-center font-bold text-lg">
                            0%
                        </div>
                        <h2 className="text-lg font-bold text-slate-800">{t.zeroCommissionTitle}</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">{t.zeroCommissionDesc}</p>
                    </div>

                    <div className="bg-white p-7 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800">{t.zeroSpamTitle}</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">{t.zeroSpamDesc}</p>
                    </div>

                    <div className="bg-white p-7 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                            <Award className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800">{t.certifiedProsTitle}</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">{t.certifiedProsDesc}</p>
                    </div>
                </section>

                {/* PRICING MATRIX TABLE */}
                <section className="bg-white p-8 md:p-10 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <span className="text-xs font-bold text-[#D59B2B] uppercase tracking-wider">{displayCity}</span>
                            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mt-1">{t.costMatrixTitle}</h2>
                        </div>
                        <div className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-600">
                            {country.currency.code} ({country.currency.symbol})
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 pt-4">
                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                            <div className="text-xs text-slate-500 font-semibold uppercase">{t.aptType}</div>
                            <div className="text-2xl font-extrabold text-slate-800">
                                {country.currency.symbol}{Math.round(city.priceLow * 0.75).toLocaleString()} – {country.currency.symbol}{Math.round(city.priceLow * 1.05).toLocaleString()}
                            </div>
                            <p className="text-xs text-slate-600">{t.aptSpec}</p>
                        </div>

                        <div className="p-6 rounded-2xl bg-amber-50/60 border border-[#D59B2B]/40 space-y-3 relative overflow-hidden">
                            <span className="absolute top-2 right-2 rtl:right-auto rtl:left-2 bg-[#D59B2B] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">{t.mostPopular}</span>
                            <div className="text-xs text-[#D59B2B] font-bold uppercase">{t.houseType}</div>
                            <div className="text-2xl font-extrabold text-slate-800">
                                {country.currency.symbol}{city.priceLow.toLocaleString()} – {country.currency.symbol}{Math.round(city.priceHigh * 0.85).toLocaleString()}
                            </div>
                            <p className="text-xs text-slate-600">{t.houseSpec}</p>
                        </div>

                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                            <div className="text-xs text-slate-500 font-semibold uppercase">{t.villaType}</div>
                            <div className="text-2xl font-extrabold text-slate-800">
                                {country.currency.symbol}{Math.round(city.priceHigh * 0.85).toLocaleString()} – {country.currency.symbol}{city.priceHigh.toLocaleString()}+
                            </div>
                            <p className="text-xs text-slate-600">{t.villaSpec}</p>
                        </div>
                    </div>
                </section>

                {/* CLIMATE & REGIONAL SUBSIDY SPECIFICATIONS */}
                <section className="bg-gradient-to-br from-slate-900 to-[#1F2D3D] text-white p-8 md:p-10 rounded-3xl shadow-xl space-y-6">
                    <div className="flex items-center gap-3">
                        <Thermometer className="w-6 h-6 text-[#D59B2B]" />
                        <h2 className="text-2xl font-bold text-white">{t.climateTitle} — {displayCity}</h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 pt-2">
                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-1">
                            <div className="text-xs text-slate-400 font-semibold uppercase">{t.summerPeak}</div>
                            <div className="text-2xl font-extrabold text-amber-400">{city.summerHighC}°C / {Math.round(city.summerHighC * 9/5 + 32)}°F</div>
                            <p className="text-xs text-slate-300">{t.summerSpec}</p>
                        </div>

                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-1">
                            <div className="text-xs text-slate-400 font-semibold uppercase">{t.winterLow}</div>
                            <div className="text-2xl font-extrabold text-blue-400">{city.winterLowC}°C / {Math.round(city.winterLowC * 9/5 + 32)}°F</div>
                            <p className="text-xs text-slate-300">{t.winterSpec}</p>
                        </div>

                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-1">
                            <div className="text-xs text-slate-400 font-semibold uppercase">{t.grantCardLabel}</div>
                            <div className="text-xl font-bold text-emerald-400">{grantInfo.amount}</div>
                            <p className="text-xs text-slate-300">{grantInfo.title}</p>
                        </div>
                    </div>
                </section>

                {/* VERIFIED LOCAL PROS OR HONEST ONBOARDING BLOCK (ZERO FRENCH FALLBACK!) */}
                {localPros.length > 0 ? (
                    <section className="space-y-6">
                        <div>
                            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
                                {displayCity} — {t.certifiedProsTitle}
                            </h2>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {localPros.map(pro => (
                                <Link
                                    key={pro.id}
                                    href={withLocalePath(`/pro/${pro.slug}`, locale)}
                                    className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                                >
                                    <div className="space-y-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-500 group-hover:bg-[#FFF8ED] group-hover:text-[#D59B2B] transition-colors">
                                            {pro.logo_url ? (
                                                <img src={pro.logo_url} alt={pro.nom_entreprise} className="w-full h-full object-contain p-1" />
                                            ) : (
                                                pro.nom_entreprise.charAt(0)
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 group-hover:text-[#D59B2B] transition-colors line-clamp-1">{pro.nom_entreprise}</h3>
                                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                                <MapPin className="w-3 h-3 text-[#D59B2B]" /> {pro.ville || displayCity}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs font-semibold text-[#D59B2B]">
                                        <span>{t.viewProfile}</span>
                                        <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                ) : (
                    <section className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200/90 shadow-sm">
                        <div className="max-w-3xl space-y-4">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-[#D59B2B] border border-amber-200 text-xs font-bold uppercase tracking-wider">
                                <Shield className="w-3.5 h-3.5" /> {t.onboardingBadge}
                            </span>
                            <h2 className="text-2xl font-bold text-[#1F2D3D]">
                                {t.onboardingTitle(displayCity, countryName)}
                            </h2>
                            <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                                {t.onboardingDesc(displayCity, countryName)}
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2">
                                <ContactWizard
                                    triggerButton={
                                        <Button className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-11 px-6">
                                            {t.freeQuoteBtn}
                                        </Button>
                                    }
                                />
                                <Link href={withLocalePath('/inscription', locale)}>
                                    <Button variant="outline" className="border-slate-300 text-[#1F2D3D] hover:border-[#D59B2B] font-semibold h-11 px-6">
                                        <Wrench className="w-4 h-4 mr-2 text-[#D59B2B]" />
                                        {t.applyProBtn}
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </section>
                )}

                {/* TECHNICAL Q&A SECTION (Visible content without retired FAQPage JSON-LD) */}
                <section className="bg-white p-8 md:p-10 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                    <div className="flex items-center gap-3">
                        <HelpCircle className="w-6 h-6 text-[#D59B2B]" />
                        <h2 className="text-2xl font-bold text-slate-800">{t.faqTitle} — {displayCity}</h2>
                    </div>

                    <div className="space-y-6 pt-2">
                        <div className="border-b border-slate-100 pb-5">
                            <h3 className="font-bold text-base text-slate-800 mb-2">
                                {displayCity}: {t.estCostTitle}
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                {country.currency.symbol}{city.priceLow.toLocaleString()} – {country.currency.symbol}{city.priceHigh.toLocaleString()} ({country.currency.code}) — {buildingTip}
                            </p>
                        </div>

                        <div>
                            <h3 className="font-bold text-base text-slate-800 mb-2">
                                {grantInfo.title} ({grantInfo.amount})
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                {t.certifiedProsDesc}
                            </p>
                        </div>
                    </div>
                </section>

                {/* NEARBY CITIES IN THIS COUNTRY */}
                {country.cities.length > 1 && (
                    <section className="space-y-4 pt-6 border-t border-slate-200">
                        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                            {t.nearbyCities} {countryName}
                        </h2>
                        <div className="flex flex-wrap gap-2">
                            {country.cities.map(c => (
                                <Link
                                    key={c.slug}
                                    href={withLocalePath(`/hvac/${country.slug}/${c.slug}`, locale)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                        c.slug === city.slug
                                            ? 'bg-[#1F2D3D] text-white shadow-sm'
                                            : 'bg-white border border-slate-200 text-slate-700 hover:border-[#D59B2B] hover:text-[#D59B2B]'
                                    }`}
                                >
                                    {getCityDisplayName(c, locale)}
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
