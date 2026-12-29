import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getServerLocale } from '@/lib/server-locale';
import { Locale, withLocalePath, translateTerm } from '@/lib/i18n';
import { getMarketCity, getCityDisplayName, getCityGrantInfo, getMarketIndexableLocales } from '@/data/international-markets';
import { getVerifiedCityPros } from '@/lib/city-pro-matcher';
import { getCityDossier } from '@/data/city-dossiers';
import {
    MapPin,
    Shield,
    Thermometer,
    ArrowRight,
    HelpCircle,
    Sparkles,
    DollarSign,
    Award,
    Wrench,
    Building2,
    CheckCircle2
} from 'lucide-react';
import { ContactWizard } from '@/components/features/contact/contact-wizard';
import { Button } from '@/components/ui/button';
import { ItemListJsonLd, resolveProNativeLocale, sanitizePostalCode } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

interface PageProps {
    params: Promise<{
        country: string;
        city: string;
    }>;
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
    urbanBadge: string;
    climateBadge: string;
    regulationBadge: string;
    maintenanceBadge: string;
    networkBadge: string;
    driversHeading: string;
}> = {
    en: {
        home: "Home",
        grantBadgePrefix: "Regional Incentive",
        estCostTitle: "Turnkey Installation Range",
        freeQuoteBtn: "Request Direct Project Quote",
        freeQuoteDesc: "0% commission • Licensed HVAC Contractors • Zero lead resale",
        zeroCommissionTitle: "0% Commission Platform",
        zeroCommissionDesc: "Contractors retain 100% of their project fee. Property owners receive transparent pricing without lead-broker markups.",
        zeroSpamTitle: "Zero Lead Resale",
        zeroSpamDesc: "Your architectural plans and contact details are never auctioned to competing call centers.",
        certifiedProsTitle: "Licensed Air Conditioning & HVAC Companies",
        certifiedProsDesc: "Every listed company is audited for trade registration, F-Gas / EPA refrigerant certification, and HVAC liability coverage.",
        costMatrixTitle: "Air Conditioning Installation & Concealed Ducted Cost Benchmark",
        aptType: "2-3 Bedroom Apartment (60-85 m²)",
        aptSpec: "Slim ceiling plenum fan coil, inverter outdoor condenser, linear architectural slot diffusers.",
        houseType: "Single-Family Residence (100-150 m²)",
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
        onboardingTitle: (city, country) => `Verified HVAC Contractor Onboarding Open in ${city}, ${country}`,
        onboardingDesc: (city, country) => `We never display unverified or out-of-country listings. Submit your project brief to request a tailored match in ${city}, or apply for Verified Expert accreditation if you are a licensed HVAC company serving ${city}.`,
        applyProBtn: "Register as Licensed HVAC Company",
        faqTitle: "Local HVAC Questions & Costs",
        nearbyCities: "Other Metropolitan HVAC Guides in",
        viewProfile: "View Company Profile",
        urbanBadge: "Architecture & Building Stock",
        climateBadge: "Climate Load & Sizing",
        regulationBadge: "Permits, Codes & Rebates",
        maintenanceBadge: "Preventive Maintenance",
        networkBadge: "Verified HVAC Network",
        driversHeading: "Key Regulatory & Technical Benchmarks",
    },
    de: {
        home: "Startseite",
        grantBadgePrefix: "Regionale Förderung",
        estCostTitle: "Richtpreis Schlüsselfertig",
        freeQuoteBtn: "Direktes Projektangebot anfordern",
        freeQuoteDesc: "0 % Provision • Zertifizierte Klimatechnik-Fachbetriebe • Kein Lead-Verkauf",
        zeroCommissionTitle: "0 % Provisionsfreie Plattform",
        zeroCommissionDesc: "Fachbetriebe behalten 100 % ihres Honorars. Sie zahlen keinerlei Vermittler- oder Makleraufschläge.",
        zeroSpamTitle: "Kein Weiterverkauf Ihrer Daten",
        zeroSpamDesc: "Ihre Projektunterlagen werden nicht an konkurrierende Portale weiterverkauft.",
        certifiedProsTitle: "Geprüfte Klimatechnik-Fachbetriebe & Kälteanlagenbauer",
        certifiedProsDesc: "Dokumentenprüfung von Kälteschein (ChemKlimaschutzV / F-Gase), Handelsregister und Betriebshaftpflicht.",
        costMatrixTitle: "Richtpreise für Klimaanlage Installation, Kanal-Klima & VRF",
        aptType: "2-3-Zimmer-Wohnung (60-85 m²)",
        aptSpec: "Flaches Zwischendecken-Kanalgerät, Inverter-Außeneinheit und dezente Schlitzdurchlässe.",
        houseType: "Einfamilienhaus (100-150 m²)",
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
        onboardingTitle: (city, country) => `Akkreditierung für geprüfte Klimatechnik-Fachbetriebe in ${city} (${country})`,
        onboardingDesc: (city, country) => `Wir zeigen keine ungeprüften oder ausländischen Ersatzprofile an. Reichen Sie Ihr Projekt in ${city} direkt ein oder registrieren Sie Ihren zertifizierten Kälte-Klima-Fachbetrieb.`,
        applyProBtn: "Als Klimatechnik-Fachbetrieb registrieren",
        faqTitle: "Häufige Fragen zur Klimaanlage Installation",
        nearbyCities: "Weitere Städte in",
        viewProfile: "Fachbetrieb ansehen",
        urbanBadge: "Architektur & Gebäudebestand",
        climateBadge: "Klima & Kühllastberechnung",
        regulationBadge: "GEG, Förderung & Schallschutz",
        maintenanceBadge: "Wartung & Hygiene",
        networkBadge: "Geprüftes Fachbetriebs-Netzwerk",
        driversHeading: "Lokale Normen & Förderkriterien",
    },
    es: {
        home: "Inicio",
        grantBadgePrefix: "Incentivo Regional",
        estCostTitle: "Instalación Llave en Mano",
        freeQuoteBtn: "Solicitar Presupuesto Directo",
        freeQuoteDesc: "0 % comisión • Empresas de Climatización Habilitadas • Sin reventa de datos",
        zeroCommissionTitle: "Plataforma 0 % Comisión",
        zeroCommissionDesc: "Las empresas instaladoras conservan el 100 % de su presupuesto, sin recargos de intermediarios.",
        zeroSpamTitle: "Sin Reventa de Contactos",
        zeroSpamDesc: "Sus datos nunca se subastan entre múltiples empresas ni centros de llamadas.",
        certifiedProsTitle: "Empresas de Climatización e Instaladores Autorizados",
        certifiedProsDesc: "Verificación documental de habilitación RITE, gases fluorados y seguro de responsabilidad civil.",
        costMatrixTitle: "Precios de Instalación de Aire Acondicionado por Conductos y VRF",
        aptType: "Piso de 2-3 Dormitorios (60-85 m²)",
        aptSpec: "Unidad interior de baja silueta en falso techo, condensadora inverter y difusores lineales.",
        houseType: "Vivienda Unifamiliar (100-150 m²)",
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
        onboardingTitle: (city, country) => `Acreditación Abierta para Empresas de Climatización en ${city} (${country})`,
        onboardingDesc: (city, country) => `No mostramos empresas no verificadas ni de otros países. Solicite presupuesto directo para su instalación en ${city} o registre su empresa instaladora RITE.`,
        applyProBtn: "Registrar Empresa de Climatización",
        faqTitle: "Preguntas Frecuentes sobre Climatización",
        nearbyCities: "Otras Ciudades en",
        viewProfile: "Ver ficha de empresa",
        urbanBadge: "Arquitectura y Parque Edificado",
        climateBadge: "Clima y Cálculo Térmico",
        regulationBadge: "Normativa RITE, Ordenanzas y Ayudas",
        maintenanceBadge: "Mantenimiento Preventivo",
        networkBadge: "Red de Empresas Verificadas",
        driversHeading: "Claves Técnicas y Normativas Locales",
    },
    it: {
        home: "Home",
        grantBadgePrefix: "Incentivo / Detrazione",
        estCostTitle: "Installazione Chiavi in Mano",
        freeQuoteBtn: "Richiedi Preventivo Diretto",
        freeQuoteDesc: "0 % commissioni • Imprese di Climatizzazione F-Gas • Nessuna rivendita dati",
        zeroCommissionTitle: "Piattaforma Zero Commissioni",
        zeroCommissionDesc: "Le imprese mantengono il 100 % del compenso, senza rincari di intermediazione sul preventivo.",
        zeroSpamTitle: "Zero Rivendita di Lead",
        zeroSpamDesc: "La tua richiesta non viene mai ceduta a call center o portali multipli.",
        certifiedProsTitle: "Imprese di Climatizzazione e Installatori Certificati F-Gas",
        certifiedProsDesc: "Verifica documentale di visura camerale, abilitazione DM 37/08, patentino F-Gas e polizza RCT.",
        costMatrixTitle: "Prezzi Installazione Aria Condizionata Canalizzata e VRF",
        aptType: "Appartamento 2-3 Locali (60-85 m²)",
        aptSpec: "Unità canalizzata ribassata a controsoffitto, motore inverter e bocchette lineari.",
        houseType: "Abitazione Indipendente (100-150 m²)",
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
        onboardingTitle: (city, country) => `Accreditamento Aperto per Imprese di Climatizzazione a ${city} (${country})`,
        onboardingDesc: (city, country) => `Non mostriamo profili esteri o non verificati. Invia i dettagli del tuo progetto a ${city} oppure candidati come impresa installatrice o studio termotecnico.`,
        applyProBtn: "Registra Impresa di Climatizzazione",
        faqTitle: "Domande Frequenti e Costi Locali",
        nearbyCities: "Altre Città in",
        viewProfile: "Vedi scheda impresa",
        urbanBadge: "Architettura e Contesto Urbano",
        climateBadge: "Clima e Dimensionamento Termico",
        regulationBadge: "Normativa DM 37/08, F-Gas e Detrazioni",
        maintenanceBadge: "Manutenzione e Igiene Impianto",
        networkBadge: "Rete Imprese Verificate",
        driversHeading: "Requisiti Tecnici e Normativi Locali",
    },
    fi: {
        home: "Etusivu",
        grantBadgePrefix: "Alueellinen Energiatuki",
        estCostTitle: "Avaimet Käteen -Hintataso",
        freeQuoteBtn: "Pyydä Suora Projektitarjous",
        freeQuoteDesc: "0 % provisio • Tukes-Sertifioidut LVI-Yritykset • Ei liidien jälleenmyyntiä",
        zeroCommissionTitle: "0 % Välityspalkkioton Alusta",
        zeroCommissionDesc: "LVI-yritykset pitävät 100 % palkkiostaan ilman välikäsien hintalisää.",
        zeroSpamTitle: "Ei Tietojen Jälleenmyyntiä",
        zeroSpamDesc: "Yhteystietojasi ei koskaan huutokaupata useille puhelinmyyjille.",
        certifiedProsTitle: "Tukes-Sertifioidut LVI- ja Lämpöpumppuyritykset",
        certifiedProsDesc: "Tarkastamme Y-tunnuksen, Tukes-kylmäaineluvat ja voimassa olevan vastuuvakuutuksen.",
        costMatrixTitle: "Ilmalämpöpumpun ja Kanavailmastoinnin Asennushinnat",
        aptType: "2-3 Huoneen Kerrostaloasunto (60-85 m²)",
        aptSpec: "Matala alakattoon piilotettu kanavayksikkö tai jäähdytysratkaisu ja hiljainen invertteriulkoyksikkö.",
        houseType: "Omakotitalo / Rivitalo (100-150 m²)",
        houseSpec: "Huonekohtainen vyöhykesäätö, äänenvaimennus < 21 dB(A) ja älytermostaatit.",
        villaType: "Suuri Kivitalo / Liiketila (180+ m²)",
        villaSpec: "VRF/VRV-monivyöhykejärjestelmä, moottoroidut säätöpellit huoneittain ja taloautomaatio.",
        mostPopular: "Suosituin",
        climateTitle: "Mitoituslämpötilat ja Kotitalousvähennys",
        summerPeak: "Kesän Mitoituslämpötila",
        summerSpec: "Tarkka jäähdytys- ja kosteudenpoistotehon mitoitus.",
        winterLow: "Talven Mitoituslämpötila",
        winterSpec: "Korkean SCOP-hyötysuhteen pakkasinvertteritekniikka.",
        grantCardLabel: "Soveltuva Tuki / Vähennys",
        onboardingBadge: "Urakoitsijahaku Avoinna",
        onboardingTitle: (city, country) => `Sertifioitujen LVI-Yritysten Haku Avoinna: ${city} (${country})`,
        onboardingDesc: (city, country) => `Emme näytä ulkomaisia täyteprofiileja. Jätä suora tarjouspyyntö kohteeseen ${city} tai ilmoita Tukes-rekisteröity LVI-yrityksesi mukaan.`,
        applyProBtn: "Rekisteröi LVI-Yritys",
        faqTitle: "Usein Kysytyt Kysymykset ja Hinnat",
        nearbyCities: "Muut Kaupungit:",
        viewProfile: "Katso yrityksen tiedot",
        urbanBadge: "Rakennuskanta ja Arkkitehtuuri",
        climateBadge: "Ilmasto ja Lämpötekninen Mitoitus",
        regulationBadge: "Tukes-Luvat, Taloyhtiöt ja Vähennykset",
        maintenanceBadge: "Huolto ja Kunnossapito",
        networkBadge: "Varmennetut LVI-Urakoitsijat",
        driversHeading: "Paikalliset Määräykset ja Suunnitteluperusteet",
    },
    ar: {
        home: "الرئيسية",
        grantBadgePrefix: "معايير وبرامج الكفاءة",
        estCostTitle: "التكلفة التقديرية للتوريد والتركيب",
        freeQuoteBtn: "طلب عرض سعر مباشر من الشركات",
        freeQuoteDesc: "0% عمولة • شركات ومقاولو تكييف معتمدون • بدون وسطاء",
        zeroCommissionTitle: "منصة بدون أي عمولات (0%)",
        zeroCommissionDesc: "تحصل شركة التكييف على 100% من قيمة عقدها دون أي عمولات سمسرة ترفع التكلفة على المالك.",
        zeroSpamTitle: "خصوصية تامة بدون بيع الطلبات",
        zeroSpamDesc: "لا نبيع رقم هاتفك أو مخططات مشروعك لمراكز اتصال أو وسطاء.",
        certifiedProsTitle: "شركات ومقاولو التكييف المركزي والمخفي المعتمدون",
        certifiedProsDesc: "ندقق السجل التجاري والتأمين المهني وكفاءة تنفيذ أنظمة الدكت والـ VRF لكل شركة.",
        costMatrixTitle: "تكلفة تركيب التكييف المخفي (كونسيلد / دكت) وأنظمة VRF",
        aptType: "شقة 2-3 غرف نوم (60-85 م²)",
        aptSpec: "وحدة داخلية مخفية بالأسقف المستعارة، ضاغط إنفرتر خارجي، وجريلات خطية معمارية.",
        houseType: "منزل أو فيلا متوسطة (100-150 م²)",
        houseSpec: "تحكم متعدد المناطق، عزل صوتي لصناديق الهواء أقل من 21 ديسيبل، وثرموستات ذكي لكل غرفة.",
        villaType: "فيلا فاخرة أو مبنى تجاري (180+ م²)",
        villaSpec: "منظومة تكييف مركزي VRF/VRV، دمبرات آلية مستقلة لكل غرفة، وربط مع أنظمة البيت الذكي.",
        mostPopular: "الأكثر طلباً",
        climateTitle: "درجات الحرارة التصميمية ومعايير كفاءة الطاقة",
        summerPeak: "ذروة الحمل الحراري صيفاً",
        summerSpec: "تصميم دقيق للأحمال المحسوسة والكامنة وضبط الضغط الاستاتيكي لمجاري الهواء.",
        winterLow: "درجة التصميم الشتوية",
        winterSpec: "تقنية إنفرتر عالية الكفاءة توفر تبريداً وتدفئة مستقرين على مدار العام.",
        grantCardLabel: "البرنامج / المعيار المعتمد محلياً",
        onboardingBadge: "اعتماد شركات التكييف مفتوح",
        onboardingTitle: (city, country) => `اعتماد شركات ومقاولي التكييف مفتوح في ${city} (${country})`,
        onboardingDesc: (city, country) => `نحن لا نعرض شركات غير معتمدة أو من خارج الدولة. أرسل تفاصيل مشروعك في ${city} للحصول على عرض سعر مباشر، أو سجل شركتك إذا كنت مقاول تكييف مرخصاً.`,
        applyProBtn: "تسجيل شركة تكييف معتمدة",
        faqTitle: "الأسئلة الشائعة وتكاليف التكييف",
        nearbyCities: "مدن رئيسية أخرى في",
        viewProfile: "عرض ملف الشركة",
        urbanBadge: "العمران وطبيعة المباني",
        climateBadge: "المناخ وحساب الأحمال الحرارية",
        regulationBadge: "المواصفات القياسية واشتراطات الكفاءة",
        maintenanceBadge: "نصائح الصيانة الدورية",
        networkBadge: "شبكة شركات التكييف المعتمدة",
        driversHeading: "أبرز المحددات الهندسية والتنظيمية المحلية",
    },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { country: countrySlug, city: citySlug } = await params;
    const locale = await getServerLocale();
    const market = getMarketCity(countrySlug, citySlug);

    if (!market) {
        return {
            title: "Air Conditioning Installation & Licensed HVAC Contractors | DuctedExpert",
            robots: { index: false, follow: true },
        };
    }

    const { country, city } = market;
    const countryName = country.name[locale] || country.name.en;
    const displayCity = getCityDisplayName(city, locale);
    const grantInfo = getCityGrantInfo(country, city, locale);

    const canonicalUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}/${city.slug}`;
    const allowedLocales = getMarketIndexableLocales(country);
    const localPros = await getVerifiedCityPros(
        country.code,
        city.slug,
        city.name,
        city.localizedName,
        12
    );
    const shouldIndex = allowedLocales.includes(locale) && localPros.length > 0;

    let title = `Air Conditioning Installation in ${displayCity}: Licensed HVAC Companies & Ducted AC | DuctedExpert`;
    let description = `Compare licensed HVAC contractors and air conditioning installation companies in ${displayCity} (${countryName}). Concealed ducted AC, VRF systems, costs (${country.currency.symbol}${city.priceLow.toLocaleString()}-${country.currency.symbol}${city.priceHigh.toLocaleString()}) & ${grantInfo.title}.`;
    let keywords: string[] = [
        `air conditioning installation ${displayCity}`,
        `HVAC contractors ${displayCity}`,
        `HVAC companies ${displayCity}`,
        `ducted air conditioning ${displayCity}`,
        `heat pump installation ${displayCity}`,
    ];

    if (locale === 'ar') {
        title = `تركيب تكييف مركزي ومخفي (كونسيلد) في ${displayCity}: شركات تكييف معتمدة | DuctedExpert`;
        description = `تواصل مباشرة مع شركات التكييف المركزي ومقاولي تركيب التكييف المخفي (دكت / كونسيلد) وأنظمة VRF في ${displayCity} (${countryName}). التكلفة ${city.priceLow.toLocaleString()}-${city.priceHigh.toLocaleString()} ${country.currency.symbol} بدون عمولة.`;
        keywords = [
            `شركة تكييف في ${displayCity}`,
            `تركيب تكييف مركزي ${displayCity}`,
            `تكييف مخفي كونسيلد ${displayCity}`,
            `مقاول تكييف دكت ${displayCity}`,
            `تكييف VRF ${displayCity}`,
        ];
    } else if (locale === 'de') {
        title = `Klimaanlage Installation in ${displayCity}: Klimatechnik Fachbetriebe & Kosten | DuctedExpert`;
        description = `Geprüfte Klimatechnik-Fachbetriebe und Kälteanlagenbauer in ${displayCity} (${countryName}). Klimaanlage einbauen, Kanal-Klimaanlagen, Wärmepumpen, Richtpreise (${country.currency.symbol}${city.priceLow.toLocaleString()}-${country.currency.symbol}${city.priceHigh.toLocaleString()}) & ${grantInfo.title}.`;
        keywords = [
            `Klimaanlage ${displayCity}`,
            `Klimaanlage Installation ${displayCity}`,
            `Klimatechnik Fachbetrieb ${displayCity}`,
            `Klimaanlage einbauen ${displayCity}`,
            `Kanal-Klimaanlage ${displayCity}`,
        ];
    } else if (locale === 'es') {
        title = `Instalación de Aire Acondicionado en ${displayCity}: Empresas de Climatización | DuctedExpert`;
        description = `Contacte en directo con empresas de climatización e instaladores autorizados de aire acondicionado por conductos, aerotermia y VRF en ${displayCity}. Precios (${country.currency.symbol}${city.priceLow.toLocaleString()}-${country.currency.symbol}${city.priceHigh.toLocaleString()}) y ${grantInfo.title}.`;
        keywords = [
            `instalación aire acondicionado ${displayCity}`,
            `empresas de climatización ${displayCity}`,
            `aire acondicionado por conductos ${displayCity}`,
            `instaladores aire acondicionado ${displayCity}`,
            `climatización HVAC ${displayCity}`,
        ];
    } else if (locale === 'it') {
        title = `Installazione Aria Condizionata a ${displayCity}: Imprese di Climatizzazione | DuctedExpert`;
        description = `Contatta direttamente imprese e ditte di climatizzazione certificate F-Gas a ${displayCity} per installazione aria condizionata, impianti canalizzati, pompe di calore e VRF (${country.currency.symbol}${city.priceLow.toLocaleString()}-${country.currency.symbol}${city.priceHigh.toLocaleString()}).`;
        keywords = [
            `installazione aria condizionata ${displayCity}`,
            `imprese climatizzazione ${displayCity}`,
            `ditte aria condizionata ${displayCity}`,
            `climatizzatore canalizzato ${displayCity}`,
            `pompa di calore ${displayCity}`,
        ];
    } else if (locale === 'fi') {
        title = `Ilmalämpöpumppu ja Ilmastointi Asennus ${displayCity}: LVI-Yritykset | DuctedExpert`;
        description = `Vertaa Tukes-sertifioidut LVI-yritykset kohteessa ${displayCity}: ilmalämpöpumppu asennus, ilmastointiasennus, kanavailmastointi, hinta (${country.currency.symbol}${city.priceLow.toLocaleString()}-${country.currency.symbol}${city.priceHigh.toLocaleString()}) ja ${grantInfo.title}.`;
        keywords = [
            `ilmalämpöpumppu ${displayCity}`,
            `ilmalämpöpumppu asennus ${displayCity}`,
            `ilmastointi asennus ${displayCity}`,
            `LVI-yritys ${displayCity}`,
            `kanavailmastointi ${displayCity}`,
        ];
    }

    const languages: Record<string, string> = {};
    for (const l of allowedLocales) {
        languages[l] = `https://www.ductedexpert.com/${l}/hvac/${country.slug}/${city.slug}`;
    }
    languages['x-default'] = `https://www.ductedexpert.com/en/hvac/${country.slug}/${city.slug}`;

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
    const dossier = getCityDossier(country.code, city.slug, locale, country.defaultLocale);
    const buildingTip =
        dossier?.heroSubtitle ||
        city.buildingTypeTip[locale] ||
        city.buildingTypeTip.en ||
        city.buildingTypeTip[country.defaultLocale] ||
        "";

    // Smart matching: localized/native city names + accent normalization + 85 km Haversine radius in same country
    const localPros = await getVerifiedCityPros(
        country.code,
        city.slug,
        city.name,
        city.localizedName,
        12
    );

    const isRtl = locale === 'ar';
    const countryHubUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}`;
    const currentUrl = `https://www.ductedexpert.com/${locale}/hvac/${country.slug}/${city.slug}`;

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
        "name": `${primaryTerm} - ${displayCity}`,
        "serviceType": "Air Conditioning Installation, Concealed Ducted HVAC & VRF Engineering",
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
        <div className={`min-h-screen bg-[#FAF8F5] ${isRtl ? 'font-tajawal text-right' : 'text-left'}`}>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbSchema, serviceSchema]) }}
            />
            {localPros.length > 0 && (
                <ItemListJsonLd
                    name={`${t.certifiedProsTitle} - ${displayCity}`}
                    description={`Licensed HVAC and air conditioning installation companies serving ${displayCity}, ${countryName}.`}
                    locale={locale}
                    items={localPros.map((exp) => ({
                        name: exp.nom_entreprise,
                        slug: exp.slug,
                        city: exp.ville || displayCity,
                        postalCode: exp.code_postal || undefined,
                        streetAddress: exp.adresse || undefined,
                        country: country.code,
                        image: exp.photos?.[0]?.photo_url || exp.logo_url || undefined,
                        telephone: exp.telephone || undefined,
                        lat: exp.lat || undefined,
                        lng: exp.lng || undefined,
                        expertTypes: [exp.expert_type],
                        isLabeled: exp.is_labeled,
                    }))}
                />
            )}

            {/* HERO SECTION */}
            <header className="relative bg-gradient-to-br from-[#1F2D3D] via-[#1a2533] to-[#0f1722] text-white pt-12 pb-16 px-6 overflow-hidden border-b border-slate-800">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#D59B2B]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

                <div className="max-w-6xl mx-auto relative z-10 space-y-5">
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
                            <>شركات تركيب التكييف المركزي والمخفي (كونسيلد) في <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'de' ? (
                            <>Klimaanlage Installation & Klimatechnik-Fachbetriebe in <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'es' ? (
                            <>Instalación de Aire Acondicionado y Empresas de Climatización en <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'it' ? (
                            <>Installazione Aria Condizionata e Imprese di Climatizzazione a <span className="text-[#D59B2B]">{displayCity}</span></>
                        ) : locale === 'fi' ? (
                            <>Ilmalämpöpumppu ja Ilmastointi Asennus <span className="text-[#D59B2B]">{displayCity}</span>: LVI-Yritykset</>
                        ) : (
                            <>Air Conditioning Installation & Licensed HVAC Contractors in <span className="text-[#D59B2B]">{displayCity}</span></>
                        )}
                    </h1>

                    <p className="text-slate-200 text-base md:text-lg max-w-3xl leading-relaxed">
                        {buildingTip}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 font-bold text-sm">
                            <Sparkles className="w-4 h-4" />
                            <span>{t.grantBadgePrefix}: {grantInfo.amount}</span>
                        </div>

                        <div className="flex items-center gap-2 px-4 py-2 bg-[#D59B2B]/10 border border-[#D59B2B]/30 rounded-xl text-[#D59B2B] font-bold text-sm">
                            <DollarSign className="w-4 h-4" />
                            <span>{t.estCostTitle}: {country.currency.symbol}{city.priceLow.toLocaleString()} - {country.currency.symbol}{city.priceHigh.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="pt-3">
                        <ContactWizard
                            triggerButton={
                                <Button size="lg" className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-13 px-8 text-base shadow-xl">
                                    {t.freeQuoteBtn}
                                    <ArrowRight className={`ml-2 w-5 h-5 ${isRtl ? 'rotate-180 mr-2 ml-0' : ''}`} />
                                </Button>
                            }
                        />
                        <p className="text-xs text-slate-400 mt-2">{t.freeQuoteDesc}</p>
                    </div>
                </div>
            </header>

            {/* VERIFIED LOCAL COMPANIES RIGHT ABOVE THE FOLD FOR IMMEDIATE TRUST & CRAWLABILITY */}
            <section className="bg-white border-b border-slate-200/80 py-12 px-6">
                <div className="max-w-6xl mx-auto">
                    {localPros.length > 0 ? (
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#B88622]">{t.networkBadge}</span>
                                    <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] mt-1">
                                        {displayCity}: {t.certifiedProsTitle}
                                    </h2>
                                </div>
                                <Link
                                    href={withLocalePath(`/hvac/${country.slug}`, locale)}
                                    className="text-xs font-bold text-[#D59B2B] hover:underline inline-flex items-center gap-1"
                                >
                                    <span>{countryName}</span>
                                    <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                                </Link>
                            </div>

                            {(() => {
                                const coveredLocalities = Array.from(
                                    new Set(localPros.map((p) => (p.ville || '').trim()).filter(Boolean))
                                ).slice(0, 6);
                                const activeTechs = Array.from(
                                    new Set(
                                        localPros.flatMap((p) =>
                                            (p.technologies || []).map((tech) => translateTerm(tech.value, locale))
                                        )
                                    )
                                ).slice(0, 6);
                                const activeBrands = Array.from(
                                    new Set(localPros.flatMap((p) => (p.marques || []).map((m) => m.value)))
                                ).slice(0, 6);

                                const dynamicIntro =
                                    locale === 'ar'
                                        ? `يضم دليل ${displayCity} حالياً ${localPros.length} من شركات ومكاتب التكييف المعتمدة${coveredLocalities.length > 0 ? ` العاملة في ${coveredLocalities.join('، ')}` : ''}${activeTechs.length > 0 ? `، المتخصصة في ${activeTechs.join('، ')}` : ''}${activeBrands.length > 0 ? ` والأنظمة المعتمدة مثل ${activeBrands.join('، ')}` : ''}.`
                                        : locale === 'de'
                                          ? `Im Raum ${displayCity} sind aktuell ${localPros.length} geprüfte Klimatechnik-Fachbetriebe gelistet${coveredLocalities.length > 0 ? ` (Standorte: ${coveredLocalities.join(', ')})` : ''}${activeTechs.length > 0 ? ` mit Spezialisierung auf ${activeTechs.join(', ')}` : ''}${activeBrands.length > 0 ? ` sowie Herstellersysteme wie ${activeBrands.join(', ')}` : ''}.`
                                          : locale === 'es'
                                            ? `Actualmente ${displayCity} cuenta con ${localPros.length} empresas instaladoras verificadas${coveredLocalities.length > 0 ? ` activas en ${coveredLocalities.join(', ')}` : ''}${activeTechs.length > 0 ? `, especializadas en ${activeTechs.join(', ')}` : ''}${activeBrands.length > 0 ? ` y marcas como ${activeBrands.join(', ')}` : ''}.`
                                            : locale === 'it'
                                              ? `L'area di ${displayCity} conta attualmente ${localPros.length} imprese termotecniche verificate${coveredLocalities.length > 0 ? ` operative tra ${coveredLocalities.join(', ')}` : ''}${activeTechs.length > 0 ? `, specializzate in ${activeTechs.join(', ')}` : ''}${activeBrands.length > 0 ? ` e sistemi ${activeBrands.join(', ')}` : ''}.`
                                              : locale === 'fi'
                                                ? `Alueella ${displayCity} toimii tällä hetkellä ${localPros.length} varmennettua LVI-urakoitsijaa${coveredLocalities.length > 0 ? ` (${coveredLocalities.join(', ')})` : ''}${activeTechs.length > 0 ? `, erikoisalanaan ${activeTechs.join(', ')}` : ''}${activeBrands.length > 0 ? ` ja merkit kuten ${activeBrands.join(', ')}` : ''}.`
                                                : `${displayCity} is currently served by ${localPros.length} verified HVAC & VRF contractors${coveredLocalities.length > 0 ? ` operating across ${coveredLocalities.join(', ')}` : ''}${activeTechs.length > 0 ? `, specializing in ${activeTechs.join(', ')}` : ''}${activeBrands.length > 0 ? ` with systems from ${activeBrands.join(', ')}` : ''}.`;

                                return (
                                    <p className="text-sm text-slate-600 leading-relaxed bg-[#FAF8F5] border border-slate-200/80 rounded-xl px-4 py-3">
                                        {dynamicIntro}
                                    </p>
                                );
                            })()}

                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {localPros.map((pro) => {
                                    const proLocale = resolveProNativeLocale(pro.pays);
                                    const cleanZip = sanitizePostalCode(pro.code_postal);
                                    const proTechs = (pro.technologies || [])
                                        .slice(0, 3)
                                        .map((tech) => translateTerm(tech.value, locale));
                                    const proBrands = (pro.marques || []).slice(0, 3).map((m) => m.value);
                                    const rawSnippet = (pro.description || '').replace(/\s+/g, ' ').trim();
                                    const canShowRawSnippet =
                                        rawSnippet.length > 25 &&
                                        (locale !== 'ar' || /[\u0600-\u06FF]/.test(rawSnippet)) &&
                                        locale === proLocale;

                                    return (
                                        <Link
                                            key={pro.id}
                                            href={withLocalePath(`/pro/${pro.slug}`, proLocale)}
                                            className="bg-[#FAF8F5] hover:bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-[#D59B2B] shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/70 flex items-center justify-center font-bold text-slate-600 group-hover:text-[#D59B2B] transition-colors overflow-hidden shrink-0">
                                                        {pro.logo_url ? (
                                                            <img src={pro.logo_url} alt={pro.nom_entreprise} className="w-full h-full object-contain p-1" />
                                                        ) : (
                                                            pro.nom_entreprise.charAt(0)
                                                        )}
                                                    </div>
                                                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-[#B88622] border border-amber-200/70">
                                                        {translateTerm(pro.expert_type, locale)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-[#1F2D3D] group-hover:text-[#D59B2B] transition-colors line-clamp-1">
                                                        {pro.nom_entreprise}
                                                    </h3>
                                                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                                        <MapPin className="w-3 h-3 text-[#D59B2B] shrink-0" />
                                                        <span className="truncate">
                                                            {pro.ville || displayCity}{cleanZip ? ` (${cleanZip})` : ''}
                                                        </span>
                                                    </p>
                                                </div>
                                                {canShowRawSnippet && (
                                                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                                        {rawSnippet.slice(0, 140)}{rawSnippet.length > 140 ? '…' : ''}
                                                    </p>
                                                )}
                                                {(proTechs.length > 0 || proBrands.length > 0) && (
                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                        {proTechs.map((tech, idx) => (
                                                            <span key={`t-${idx}`} className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200/80 text-slate-600">
                                                                {tech}
                                                            </span>
                                                        ))}
                                                        {proBrands.map((brand, idx) => (
                                                            <span key={`b-${idx}`} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                                                                {brand}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pt-3.5 border-t border-slate-200/70 mt-4 flex items-center justify-between text-xs font-semibold text-[#B88622]">
                                                <span>{t.viewProfile}</span>
                                                <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl bg-[#FAF8F5] p-7 md:p-9 border border-slate-200/90">
                            <div className="max-w-3xl space-y-3.5">
                                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-[#B88622] border border-amber-200 text-xs font-bold uppercase tracking-wider">
                                    <Shield className="w-3.5 h-3.5" /> {t.onboardingBadge}
                                </span>
                                <h2 className="text-xl md:text-2xl font-bold text-[#1F2D3D]">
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
                                        <Button variant="outline" className="bg-white border-slate-300 text-[#1F2D3D] hover:border-[#D59B2B] font-semibold h-11 px-6">
                                            <Wrench className="w-4 h-4 mr-2 text-[#D59B2B]" />
                                            {t.applyProBtn}
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <main className="max-w-6xl mx-auto px-6 py-14 space-y-14">
                {/* KEY CLIMATE & INCENTIVE STRIP ON LIGHT SURFACE */}
                <section className="grid md:grid-cols-3 gap-5">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                        <div className="text-xs text-[#B88622] font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Thermometer className="w-4 h-4 text-[#D59B2B]" />
                            {t.summerPeak}
                        </div>
                        <div className="text-2xl font-extrabold text-[#1F2D3D]">
                            {city.summerHighC}°C / {Math.round(city.summerHighC * 9 / 5 + 32)}°F
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{t.summerSpec}</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                        <div className="text-xs text-[#B88622] font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Thermometer className="w-4 h-4 text-blue-600" />
                            {t.winterLow}
                        </div>
                        <div className="text-2xl font-extrabold text-[#1F2D3D]">
                            {city.winterLowC}°C / {Math.round(city.winterLowC * 9 / 5 + 32)}°F
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{t.winterSpec}</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                        <div className="text-xs text-emerald-700 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Award className="w-4 h-4 text-emerald-600" />
                            {t.grantCardLabel}
                        </div>
                        <div className="text-xl font-extrabold text-emerald-700">{grantInfo.amount}</div>
                        <p className="text-xs text-slate-600 leading-relaxed">{grantInfo.title}</p>
                    </div>
                </section>

                {/* BESPOKE 5-CHAPTER CITY EDITORIAL DOSSIER */}
                {dossier && (
                    <article className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-7 md:p-12 space-y-12">
                        {/* 1. ARCHITECTURE & URBAN BUILDING STOCK */}
                        <section className="space-y-4">
                            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B88622] bg-[#FFF8ED] border border-[#D59B2B]/30 px-3 py-1 rounded-full">
                                <Building2 className="w-3.5 h-3.5 text-[#D59B2B]" />
                                {t.urbanBadge} • {displayCity}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] leading-snug">
                                {dossier.architectureTitle}
                            </h2>
                            <div className="space-y-4 text-slate-700 text-base md:text-[17px] leading-relaxed">
                                {dossier.architectureParagraphs.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                ))}
                            </div>
                        </section>

                        {/* 2. LOCAL CLIMATE & HVAC SIZING */}
                        <section className="space-y-4 pt-8 border-t border-slate-100">
                            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B88622] bg-[#FFF8ED] border border-[#D59B2B]/30 px-3 py-1 rounded-full">
                                <Thermometer className="w-3.5 h-3.5 text-[#D59B2B]" />
                                {t.climateBadge}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] leading-snug">
                                {dossier.climateTitle}
                            </h2>
                            <div className="space-y-4 text-slate-700 text-base md:text-[17px] leading-relaxed">
                                {dossier.climateParagraphs.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                ))}
                            </div>
                        </section>

                        {/* 3. REGULATIONS, CODES & INCENTIVES */}
                        <section className="space-y-5 pt-8 border-t border-slate-100">
                            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B88622] bg-[#FFF8ED] border border-[#D59B2B]/30 px-3 py-1 rounded-full">
                                <Award className="w-3.5 h-3.5 text-[#D59B2B]" />
                                {t.regulationBadge}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] leading-snug">
                                {dossier.regulationTitle}
                            </h2>
                            <div className="space-y-4 text-slate-700 text-base md:text-[17px] leading-relaxed">
                                {dossier.regulationParagraphs.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                ))}
                            </div>

                            {dossier.keyDrivers.length > 0 && (
                                <div className="bg-[#FAF8F5] border border-slate-200/80 rounded-2xl p-6 mt-4">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#1F2D3D] mb-4">
                                        {t.driversHeading} ({displayCity})
                                    </h3>
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        {dossier.keyDrivers.map((driver, dIdx) => (
                                            <div key={dIdx} className="bg-white border border-slate-200/70 rounded-xl p-3.5 flex items-start gap-2.5">
                                                <CheckCircle2 className="w-4 h-4 text-[#D59B2B] shrink-0 mt-0.5" />
                                                <span className="text-sm font-medium text-slate-800 leading-snug">{driver}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* 4. FIELD MAINTENANCE CHECKLIST */}
                        <section className="space-y-5 pt-8 border-t border-slate-100">
                            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B88622] bg-[#FFF8ED] border border-[#D59B2B]/30 px-3 py-1 rounded-full">
                                <Wrench className="w-3.5 h-3.5 text-[#D59B2B]" />
                                {t.maintenanceBadge}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] leading-snug">
                                {dossier.maintenanceTitle}
                            </h2>
                            <p className="text-slate-700 text-base md:text-[17px] leading-relaxed">
                                {dossier.maintenanceIntro}
                            </p>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {dossier.maintenanceChecklist.map((item, mIdx) => (
                                    <div key={mIdx} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex items-start gap-3.5">
                                        <div className="w-7 h-7 rounded-full bg-[#1F2D3D] text-[#D59B2B] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                            {mIdx + 1}
                                        </div>
                                        <p className="text-sm text-slate-700 leading-relaxed">{item}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* 5. WHY VERIFIED HVAC CONTRACTORS ON DUCTEDEXPERT.COM */}
                        <section className="bg-[#1F2D3D] text-white rounded-2xl p-7 md:p-9 space-y-4">
                            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D59B2B] bg-white/10 border border-white/15 px-3 py-1 rounded-full">
                                <Shield className="w-3.5 h-3.5 text-[#D59B2B]" />
                                {t.zeroCommissionTitle}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-white leading-snug">
                                {dossier.whyVerifiedTitle}
                            </h2>
                            <div className="space-y-3.5 text-slate-200 text-base leading-relaxed">
                                {dossier.whyVerifiedParagraphs.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                ))}
                            </div>
                            <div className="pt-2">
                                <ContactWizard
                                    triggerButton={
                                        <Button className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-11 px-6">
                                            {t.freeQuoteBtn}
                                        </Button>
                                    }
                                />
                            </div>
                        </section>
                    </article>
                )}

                {/* PRICING MATRIX TABLE */}
                <section className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <span className="text-xs font-bold text-[#B88622] uppercase tracking-wider">{displayCity}</span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[#1F2D3D] mt-1">{t.costMatrixTitle}</h2>
                        </div>
                        <div className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-600">
                            {country.currency.code} ({country.currency.symbol})
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 pt-2">
                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                            <div className="text-xs text-slate-500 font-semibold uppercase">{t.aptType}</div>
                            <div className="text-2xl font-extrabold text-slate-800">
                                {country.currency.symbol}{Math.round(city.priceLow * 0.75).toLocaleString()} - {country.currency.symbol}{Math.round(city.priceLow * 1.05).toLocaleString()}
                            </div>
                            <p className="text-xs text-slate-600">{t.aptSpec}</p>
                        </div>

                        <div className="p-6 rounded-2xl bg-amber-50/60 border border-[#D59B2B]/40 space-y-3 relative overflow-hidden">
                            <span className="absolute top-2 right-2 rtl:right-auto rtl:left-2 bg-[#D59B2B] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">{t.mostPopular}</span>
                            <div className="text-xs text-[#B88622] font-bold uppercase">{t.houseType}</div>
                            <div className="text-2xl font-extrabold text-slate-800">
                                {country.currency.symbol}{city.priceLow.toLocaleString()} - {country.currency.symbol}{Math.round(city.priceHigh * 0.85).toLocaleString()}
                            </div>
                            <p className="text-xs text-slate-600">{t.houseSpec}</p>
                        </div>

                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                            <div className="text-xs text-slate-500 font-semibold uppercase">{t.villaType}</div>
                            <div className="text-2xl font-extrabold text-slate-800">
                                {country.currency.symbol}{Math.round(city.priceHigh * 0.85).toLocaleString()} - {country.currency.symbol}{city.priceHigh.toLocaleString()}+
                            </div>
                            <p className="text-xs text-slate-600">{t.villaSpec}</p>
                        </div>
                    </div>
                </section>

                {/* CITY-SPECIFIC Q&A SECTION */}
                <section className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
                    <div className="flex items-center gap-3">
                        <HelpCircle className="w-6 h-6 text-[#D59B2B]" />
                        <h2 className="text-2xl font-bold text-[#1F2D3D]">{t.faqTitle} • {displayCity}</h2>
                    </div>

                    {dossier && dossier.faqs.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {dossier.faqs.map((faq, fIdx) => (
                                <div key={fIdx} className="py-5 first:pt-2 last:pb-0">
                                    <h3 className="font-bold text-base md:text-lg text-[#1F2D3D] mb-2">
                                        {faq.question}
                                    </h3>
                                    <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                                        {faq.answer}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-6 pt-2">
                            <div className="border-b border-slate-100 pb-5">
                                <h3 className="font-bold text-base text-slate-800 mb-2">
                                    {displayCity}: {t.estCostTitle}
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    {country.currency.symbol}{city.priceLow.toLocaleString()} - {country.currency.symbol}{city.priceHigh.toLocaleString()} ({country.currency.code}) - {buildingTip}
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
                    )}
                </section>

                {/* NEARBY CITIES IN THIS COUNTRY */}
                {country.cities.length > 1 && (
                    <section className="space-y-4 pt-6 border-t border-slate-200">
                        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                            {t.nearbyCities} {countryName}
                        </h2>
                        <div className="flex flex-wrap gap-2">
                            {country.cities.map((c) => (
                                <Link
                                    key={c.slug}
                                    href={withLocalePath(`/hvac/${country.slug}/${c.slug}`, locale)}
                                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                                        c.slug === city.slug
                                            ? 'bg-[#1F2D3D] text-white shadow-xs'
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
