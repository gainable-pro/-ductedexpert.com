import type { Metadata } from "next";
import { prisma, withDbRetry } from "@/lib/prisma";
import { notFound, permanentRedirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    MapPin, Globe, Linkedin, Facebook, Youtube, CheckCircle,
    Building2, Wrench, GraduationCap, Mail
} from "lucide-react";
import { ContactWizard } from "@/components/features/contact/contact-wizard";
import { ExpertArticles } from "@/components/features/expert/expert-articles";
import { PhoneCallButton } from "@/components/features/expert/phone-call-button";
import { BrandLogo } from "@/components/ui/brand-logo";
import { VerifiedExpertBadge } from "@/components/ui/verified-expert-badge";
import { getServerLocale } from "@/lib/server-locale";
import { getAlternatesUrls, getDictionary, translateTerm } from "@/lib/i18n";
import { translateText } from "@/lib/translator";
import { unstable_cache } from "next/cache";
import {
    formatE164Phone,
    normalizeCountryIso,
    resolveDuctedImageUrl,
    resolveProNativeLocale,
    sanitizePostalCode,
} from "@/components/seo/JsonLd";

export const dynamic = 'force-dynamic';

const getDuctedExpertBySlugCached = unstable_cache(
    async (slug: string) => {
        return await withDbRetry(() =>
            prisma.expert.findUnique({
                where: { slug },
                include: {
                    technologies: true,
                    interventions_clim: true,
                    interventions_etude: true,
                    batiments: true,
                    marques: true,
                    certifications: true,
                    photos: true,
                    articles: {
                        where: { status: 'PUBLISHED' },
                        orderBy: { createdAt: 'desc' },
                        take: 50,
                        select: {
                            slug: true,
                            title: true,
                            introduction: true,
                            mainImage: true,
                            publishedAt: true,
                            createdAt: true
                        }
                    },
                    user: {
                        select: { email: true }
                    }
                }
            })
        );
    },
    ["ducted-expert-by-slug-v2"],
    { revalidate: 1800 }
);

async function getExpertBySlug(slug: string) {
    const exp = await getDuctedExpertBySlugCached(slug);
    if (!exp) return null;
    return {
        ...exp,
        articles: (exp.articles || []).map((a: any) => ({
            ...a,
            publishedAt: a.publishedAt ? new Date(a.publishedAt) : null,
            createdAt: a.createdAt ? new Date(a.createdAt) : new Date(),
        })),
    };
}

const SYSTEM_EXPERT_SLUGS = ['gainable-fr', 'redaction-gainable', 'gainable-redaction', 'bureau-etude-gainable'];

const ARABIC_CITY_NAMES: Record<string, string> = {
    'dubai': 'دبي',
    'deira': 'ديرة - دبي',
    'bur dubai': 'بر دبي',
    'abu dhabi': 'أبوظبي',
    'sharjah': 'الشارقة',
    'ajman': 'عجمان',
    'al ain': 'العين',
    'ras al khaimah': 'رأس الخيمة',
    'madinat zayed': 'مدينة زايد - الظفرة',
    'riyadh': 'الرياض',
    'jeddah': 'جدة',
    'dammam': 'الدمام',
    'al khobar': 'الخبر',
    'khobar': 'الخبر',
    'al jubail': 'الجبيل',
    'jubail': 'الجبيل',
    'al hofuf': 'الهفوف - الأحساء',
    'mecca': 'مكة المكرمة',
    'makkah': 'مكة المكرمة',
    'medina': 'المدينة المنورة',
    'al madinah al munawwarah': 'المدينة المنورة',
    'tabuk': 'تبوك',
    'buraidah': 'بريدة',
    'abha': 'أبها',
    'taif': 'الطائف',
    'yanbu': 'ينبع',
    'doha': 'الدوحة',
    'lusail': 'لوسيل',
    'al rayyan': 'الريان',
    'al wakrah': 'الوكرة',
    'al khor': 'الخور',
    'casablanca': 'الدار البيضاء',
    'rabat': 'الرباط',
    'marrakech': 'مراكش',
    'tanger': 'طنجة',
    'tangier': 'طنجة',
    'fes': 'فاس',
    'agadir': 'أكادير',
    'meknes': 'مكناس',
    'kenitra': 'القنيطرة',
};

function localizeCityForDisplay(rawVille: string | null | undefined, locale: string): string {
    const city = (rawVille || '').trim();
    if (!city) return '';
    if (locale !== 'ar') return city;
    if (/[\u0600-\u06FF]/.test(city)) return city;
    const key = city.toLowerCase().split(',')[0].trim();
    return ARABIC_CITY_NAMES[key] || city;
}

const CALL_BUTTON_COPY: Record<string, { call: string; missing: string; website: string; scopeTitle: string }> = {
    en: {
        call: "Call",
        missing: "Phone number not listed for this contractor.",
        website: "Website",
        scopeTitle: "Verified HVAC Engineering & Installation Scope",
    },
    de: {
        call: "Anrufen",
        missing: "Keine Telefonnummer für diesen Fachbetrieb hinterlegt.",
        website: "Webseite",
        scopeTitle: "Geprüftes Leistungsspektrum für Klimatechnik & Wärmepumpen",
    },
    es: {
        call: "Llamar",
        missing: "Número de teléfono no disponible para esta empresa.",
        website: "Sitio web",
        scopeTitle: "Alcance Técnico Verificado en Climatización y Conductos",
    },
    it: {
        call: "Chiama",
        missing: "Numero di telefono non indicato per questa impresa.",
        website: "Sito web",
        scopeTitle: "Ambito Tecnico Verificato in Climatizzazione Canalizzata e VRF",
    },
    fi: {
        call: "Soita",
        missing: "Puhelinnumeroa ei ole ilmoitettu tälle yritykselle.",
        website: "Verkkosivusto",
        scopeTitle: "Varmennettu LVI- ja Ilmastointiurakoinnin Toimiala",
    },
    ar: {
        call: "اتصال",
        missing: "رقم الهاتف غير مدرج لهذه الشركة.",
        website: "الموقع الإلكتروني",
        scopeTitle: "نطاق الأعمال الهندسية وتركيب أنظمة التكييف المعتمدة",
    },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    try {
        const { slug } = await params;
        if (SYSTEM_EXPERT_SLUGS.includes(slug)) {
            return {
                title: "Not Found | DuctedExpert",
                robots: { index: false, follow: false },
            };
        }
        const expert = await getExpertBySlug(slug);

        if (!expert || (expert.expert_type as string) === 'diagnostics_dpe') {
            return {
                title: "Specialist Not Found | DuctedExpert",
                description: dict.home.metaDesc,
                robots: { index: false, follow: false },
            };
        }

        const countryIso = normalizeCountryIso(expert.pays, 'FR');
        // Metropolitan French profiles belong exclusively to gainable.fr
        if (countryIso === 'FR') {
            return {
                title: "Not Found | DuctedExpert",
                robots: { index: false, follow: false },
            };
        }

        const isMoroccoGainableProfile =
            countryIso === 'MA' &&
            (expert.slug.startsWith('climatisation-pompe-a-chaleur-') ||
                expert.slug.startsWith('bureau-etude-thermique-'));
        const nativeLocale = resolveProNativeLocale(countryIso);
        const isNativeLocaleView = locale === nativeLocale;
        const storedSourceLocale =
            countryIso === 'DE'
                ? 'de'
                : countryIso === 'ES'
                  ? 'es'
                  : countryIso === 'IT'
                    ? 'it'
                    : countryIso === 'FI'
                      ? 'fi'
                      : countryIso === 'MA' || countryIso === 'BE' || expert.slug.startsWith('climatisation-pompe-a-chaleur-')
                        ? 'fr'
                        : 'en';
        const typeTranslated = translateTerm(expert.expert_type, locale);
        const localizedCity = localizeCityForDisplay(expert.ville, locale);
        const localizedCountry = translateTerm(expert.pays, locale);
        const rawTranslatedDescription =
            locale === storedSourceLocale
                ? expert.description
                : await translateText(expert.description, locale, "expert_description");

        const hasValidMetaTitleForLocale =
            Boolean(expert.metaTitle) &&
            (locale !== 'ar' || /[\u0600-\u06FF]/.test(expert.metaTitle || ''));
        const hasValidMetaDescForLocale =
            Boolean(expert.metaDesc) &&
            (locale !== 'ar' || /[\u0600-\u06FF]/.test(expert.metaDesc || ''));
        const hasValidBodyDescForLocale =
            Boolean(rawTranslatedDescription) &&
            (locale !== 'ar' || /[\u0600-\u06FF]/.test(rawTranslatedDescription || ''));

        const title =
            isNativeLocaleView && hasValidMetaTitleForLocale
                ? expert.metaTitle!.replace(/\s*\|\s*DuctedExpert\s*$/i, '') + ' | DuctedExpert'
                : locale === 'ar'
                  ? `${expert.nom_entreprise} — ${typeTranslated} في ${localizedCity} (${localizedCountry}) | DuctedExpert`
                  : `${expert.nom_entreprise} — ${typeTranslated} (${localizedCity}) | DuctedExpert`;

        const description =
            isNativeLocaleView && hasValidMetaDescForLocale
                ? expert.metaDesc!.slice(0, 158)
                : hasValidBodyDescForLocale
                  ? rawTranslatedDescription!.slice(0, 155)
                  : locale === 'ar'
                    ? `${expert.nom_entreprise}: ${typeTranslated} في ${localizedCity}، ${localizedCountry}. تركيب وصيانة أنظمة التكييف المخفي (كونسيلد / دكت) والتكييف المركزي VRF وطلب عرض سعر مباشر بدون عمولة.`
                    : `${expert.nom_entreprise} — ${typeTranslated} (${localizedCity}, ${localizedCountry}). ${dict.home.freeQuote}.`;

        const canonical = isMoroccoGainableProfile
            ? `https://www.gainable.ma/pro/${expert.slug}`
            : `https://www.ductedexpert.com/${nativeLocale}/pro/${expert.slug}`;

        return {
            title,
            description,
            alternates: { canonical },
            openGraph: {
                title,
                description,
                url: canonical,
                siteName: 'DuctedExpert',
                type: 'profile',
            },
            // Never emit conflicting `noindex` + cross-URL canonical: non-native locales 308-redirect in page(),
            // and Moroccan Gainable profiles consolidate cleanly via cross-domain rel=canonical.
            robots: { index: true, follow: true },
        };
    } catch {
        return {
            title: "DuctedExpert",
            description: dict.home.metaDesc,
        };
    }
}

export default async function PublicProfilePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const locale = await getServerLocale();
    const dict = getDictionary(locale);
    const expert = await getExpertBySlug(slug);

    if (!expert || SYSTEM_EXPERT_SLUGS.includes(slug) || (expert.expert_type as string) === 'diagnostics_dpe') {
        notFound();
    }

    const typeLabel = translateTerm(expert.expert_type, locale);
    const typeColor = expert.expert_type === 'bureau_detude'
        ? "bg-purple-100 text-purple-800"
        : "bg-blue-100 text-blue-800";

    const countryIso = normalizeCountryIso(expert.pays, "FR");
    if (countryIso === "FR") {
        notFound();
    }

    const nativeLocale = resolveProNativeLocale(countryIso);
    if (locale !== nativeLocale) {
        permanentRedirect(`/${nativeLocale}/pro/${expert.slug}`);
    }

    const cleanZip = sanitizePostalCode(expert.code_postal);
    const displayCity = localizeCityForDisplay(expert.ville, locale);
    const displayCountry = translateTerm(expert.pays, locale);
    const uiCopy = CALL_BUTTON_COPY[locale] || CALL_BUTTON_COPY.en;

    const storedSourceLocale =
        countryIso === 'DE'
            ? 'de'
            : countryIso === 'ES'
              ? 'es'
              : countryIso === 'IT'
                ? 'it'
                : countryIso === 'FI'
                  ? 'fi'
                  : countryIso === 'MA' || countryIso === 'BE' || expert.slug.startsWith('climatisation-pompe-a-chaleur-')
                    ? 'fr'
                    : 'en';
    const rawTranslatedDescription =
        storedSourceLocale === locale
            ? expert.description
            : await translateText(expert.description, locale, "expert_description");

    const translatedTechNames = expert.technologies.map((t) => translateTerm(t.value, locale));
    const translatedInterventions = expert.interventions_clim.map((t) => translateTerm(t.value, locale));
    const brandNames = expert.marques.map((m) => m.value);

    const arabicFallbackSummary =
        `${expert.nom_entreprise} شركة متخصصة في ${typeLabel} في ${displayCity} (${displayCountry}). ` +
        `تقدم خدمات الدراسة الهندسية والتوريد والتركيب والصيانة لأنظمة التكييف المخفي (كونسيلد / دكت) وأنظمة التكييف المركزي متعددة المناطق VRF/VRV والمضخات الحرارية للمشاريع السكنية والتجارية، مع إمكانية طلب عرض سعر مباشر بدون أي عمولة وساطة (0%).` +
        (translatedTechNames.length > 0 ? `\nالتقنيات المعتمدة: ${translatedTechNames.join('، ')}.` : '') +
        (brandNames.length > 0 ? ` العلامات التجارية: ${brandNames.join('، ')}.` : '');

    const translatedDescription =
        locale === 'ar' && (!rawTranslatedDescription || !/[\u0600-\u06FF]/.test(rawTranslatedDescription))
            ? arabicFallbackSummary
            : rawTranslatedDescription;

    const scopeSummaryParagraph =
        locale === 'ar'
            ? `تعمل شركة ${expert.nom_entreprise} انطلاقاً من ${displayCity} (${displayCountry}) ضمن شبكة DuctedExpert المعتمدة بدون عمولة. تشمل مجالات التدخل الهندسي حساب الأحمال الحرارية، تصميم مجاري الهواء والضغط الاستاتيكي، وتركيب وصيانة أنظمة التكييف المخفي والمركزي${translatedInterventions.length > 0 ? ` (${translatedInterventions.join('، ')})` : ''}.`
            : locale === 'de'
              ? `${expert.nom_entreprise} ist als geprüfter Fachbetrieb in ${displayCity} (${displayCountry}) im provisionsfreien DuctedExpert-Netzwerk gelistet. Zum Leistungsumfang gehören Heiz- und Kühllastberechnung, Kanalnetz-Auslegung sowie fachgerechte Montage und Wartung moderner Klima- und Wärmepumpensysteme${translatedTechNames.length > 0 ? ` (${translatedTechNames.join(', ')})` : ''}.`
              : locale === 'es'
                ? `${expert.nom_entreprise} opera en ${displayCity} (${displayCountry}) dentro de la red verificada sin comisiones DuctedExpert, ofreciendo cálculo de cargas térmicas, diseño de redes de conductos e instalación y mantenimiento de sistemas HVAC y VRF${translatedTechNames.length > 0 ? ` (${translatedTechNames.join(', ')})` : ''}.`
                : locale === 'it'
                  ? `${expert.nom_entreprise} opera a ${displayCity} (${displayCountry}) nella rete verificata a zero commissioni DuctedExpert, con servizi di dimensionamento termotecnico, progettazione canalizzata e installazione e manutenzione di impianti HVAC e VRF${translatedTechNames.length > 0 ? ` (${translatedTechNames.join(', ')})` : ''}.`
                  : locale === 'fi'
                    ? `${expert.nom_entreprise} toimii alueella ${displayCity} (${displayCountry}) DuctedExpertin välityspalkkiottomassa verkostossa tarjoten lämpöteknisen mitoituksen sekä kanavailmastoinnin ja lämpöpumppujen asennuksen ja huollon${translatedTechNames.length > 0 ? ` (${translatedTechNames.join(', ')})` : ''}.`
                    : `${expert.nom_entreprise} serves ${displayCity} (${displayCountry}) within the zero-commission DuctedExpert network, delivering thermal load sizing, static-pressure ductwork engineering, and turnkey installation and maintenance for concealed ducted HVAC and VRF systems${translatedTechNames.length > 0 ? ` (${translatedTechNames.join(', ')})` : ''}.`;

    const localizedArticles = await Promise.all(
        (expert.articles || []).map(async (art) => ({
            ...art,
            title: await translateText(art.title, locale, "title"),
            introduction: art.introduction ? await translateText(art.introduction, locale, "expert_description") : null,
        }))
    );

    const getYoutubeId = (url: string | null) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };
    const youtubeId = getYoutubeId(expert.video_url);

    const profileUrl = `https://www.ductedexpert.com/${locale}/pro/${expert.slug}`;
    const formattedPhone = formatE164Phone(expert.telephone, countryIso);
    const expertImages = [
        ...(expert.photos || []).map((p: any) => resolveDuctedImageUrl(p.photo_url)),
        ...(expert.logo_url ? [resolveDuctedImageUrl(expert.logo_url)] : []),
    ];
    if (expertImages.length === 0) {
        expertImages.push(
            expert.expert_type === 'bureau_detude'
                ? "https://www.ductedexpert.com/assets/images/hero-bureau.png"
                : "https://www.ductedexpert.com/assets/images/hero-cvc.png"
        );
    }

    const sameAs = [
        expert.site_web,
        expert.linkedin,
        expert.facebook,
        expert.youtube,
    ].filter(Boolean).map((u) => (u!.startsWith("http") ? u! : `https://${u!}`));

    const hasValidCoords = typeof expert.lat === 'number' && typeof expert.lng === 'number' && (expert.lat !== 0 || expert.lng !== 0);

    const businessJsonLd: any = {
        "@context": "https://schema.org",
        "@type": expert.expert_type === 'cvc_climatisation' ? ["HVACBusiness", "HomeAndConstructionBusiness"] : "ProfessionalService",
        "name": expert.nom_entreprise,
        "image": expertImages,
        "@id": `${profileUrl}#business`,
        "url": profileUrl,
        "address": {
            "@type": "PostalAddress",
            "streetAddress": expert.adresse || expert.ville,
            "addressLocality": expert.ville,
            ...(cleanZip ? { "postalCode": cleanZip } : {}),
            "addressCountry": countryIso
        },
        ...(hasValidCoords ? {
            "geo": {
                "@type": "GeoCoordinates",
                "latitude": expert.lat,
                "longitude": expert.lng
            }
        } : {}),
        "hasMap": `https://maps.google.com/?q=${encodeURIComponent(expert.nom_entreprise + ' ' + (expert.ville || ''))}`,
        "description": translatedDescription,
    };
    if (formattedPhone) businessJsonLd.telephone = formattedPhone;
    if (sameAs.length > 0) businessJsonLd.sameAs = sameAs;

    const breadcrumbJsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": `${profileUrl}#breadcrumb`,
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "DuctedExpert", "item": `https://www.ductedexpert.com/${locale}` },
            { "@type": "ListItem", "position": 2, "name": dict.nav.experts || "Directory", "item": `https://www.ductedexpert.com/${locale}/find-installer` },
            { "@type": "ListItem", "position": 3, "name": expert.nom_entreprise, "item": profileUrl }
        ]
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [businessJsonLd, breadcrumbJsonLd] }) }}
            />

            <main className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-8">
                    <div className="h-48 relative">
                        <div className="absolute inset-0 bg-slate-800/20 z-10"></div>
                        <img
                            src={
                                expert.expert_type === 'bureau_detude'
                                    ? "/assets/images/hero-bureau.png"
                                    : "/assets/images/hero-cvc.png"
                            }
                            alt={expert.nom_entreprise}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="px-8 pb-8">
                        <div className="flex flex-col md:flex-row items-start gap-6 -mt-32 relative z-20">
                            <div className="w-64 h-64 bg-white rounded-xl shadow-lg border-4 border-white overflow-hidden flex items-center justify-center">
                                {expert.logo_url ? (
                                    <img src={expert.logo_url} alt={expert.nom_entreprise} className="w-full h-full object-contain p-4" />
                                ) : (
                                    <span className="text-6xl font-bold text-slate-300">{expert.nom_entreprise.charAt(0)}</span>
                                )}
                            </div>

                            <div className="flex-1 pt-32 md:pt-4">
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                    <div>
                                        <div className="flex flex-col gap-1 mb-3">
                                            <h1 className="text-3xl font-bold text-[#1F2D3D]">
                                                {expert.nom_entreprise}
                                            </h1>
                                            <div className="flex items-center gap-2 text-[#D59B2B] font-semibold bg-[#FFF8ED] px-3 py-1 rounded w-fit border border-[#D59B2B]/20">
                                                <CheckCircle className="w-4 h-4" />
                                                <span>{dict.nav.verifiedExpert} • DuctedExpert.com</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 mb-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${typeColor}`}>
                                                {typeLabel}
                                            </span>
                                        </div>

                                        <div className="flex flex-col gap-3 mb-6">
                                            <div className="flex items-center gap-2 text-slate-600 font-medium">
                                                <MapPin className="w-4 h-4 text-[#D59B2B]" />
                                                <span>{displayCity}{cleanZip ? ` (${cleanZip})` : ''}, {displayCountry}</span>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3">
                                                {expert.site_web && (
                                                    <a
                                                        href={expert.site_web.startsWith('http') ? expert.site_web : `https://${expert.site_web}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium hover:bg-white hover:border-[#D59B2B] hover:text-[#D59B2B] transition-all"
                                                    >
                                                        <Globe className="w-4 h-4" />
                                                        <span>{uiCopy.website}</span>
                                                    </a>
                                                )}
                                                {expert.linkedin && (
                                                    <a
                                                        href={expert.linkedin.startsWith('http') ? expert.linkedin : `https://${expert.linkedin}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium hover:bg-[#0077b5] hover:border-[#0077b5] hover:text-white transition-all"
                                                    >
                                                        <Linkedin className="w-4 h-4" />
                                                        <span>LinkedIn</span>
                                                    </a>
                                                )}
                                                {expert.facebook && (
                                                    <a
                                                        href={expert.facebook.startsWith('http') ? expert.facebook : `https://${expert.facebook}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white transition-all"
                                                    >
                                                        <Facebook className="w-4 h-4" />
                                                        <span>Facebook</span>
                                                    </a>
                                                )}
                                                {expert.youtube && (
                                                    <a
                                                        href={expert.youtube.startsWith('http') ? expert.youtube : `https://${expert.youtube}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white transition-all"
                                                    >
                                                        <Youtube className="w-4 h-4" />
                                                        <span>YouTube</span>
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <PhoneCallButton
                                            telephone={expert.telephone}
                                            label={uiCopy.call}
                                            missingPhoneMessage={uiCopy.missing}
                                        />
                                        <ContactWizard
                                            preSelectedExperts={[{
                                                id: expert.id,
                                                nom_entreprise: expert.nom_entreprise,
                                                expert_type: expert.expert_type,
                                                ville: expert.ville
                                            }]}
                                            triggerButton={
                                                <Button className="bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-12 px-8 shadow-md">
                                                    {dict.home.requestQuote}
                                                </Button>
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        {/* DESCRIPTION */}
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 space-y-4">
                            <h2 className="text-xl font-bold text-[#1F2D3D]">
                                {expert.nom_entreprise} – {displayCity}
                            </h2>
                            <p className={`text-slate-600 leading-relaxed whitespace-pre-line ${locale === 'ar' ? 'text-right font-tajawal' : 'text-left'}`}>
                                {translatedDescription}
                            </p>
                            <div className="pt-4 border-t border-slate-100">
                                <h3 className="text-sm font-bold text-[#B88622] uppercase tracking-wider mb-2">
                                    {uiCopy.scopeTitle}
                                </h3>
                                <p className={`text-sm text-slate-600 leading-relaxed ${locale === 'ar' ? 'text-right font-tajawal' : 'text-left'}`}>
                                    {scopeSummaryParagraph}
                                </p>
                            </div>
                        </section>

                        {/* VIDEO */}
                        {expert.video_url && (
                            <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                                <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-inner">
                                    {youtubeId ? (
                                        <iframe
                                            width="100%"
                                            height="100%"
                                            src={`https://www.youtube.com/embed/${youtubeId}`}
                                            title="Video"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    ) : (
                                        <video
                                            src={expert.video_url}
                                            controls
                                            playsInline
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                </div>
                            </section>
                        )}

                        {/* PHOTO GALLERY */}
                        {expert.photos && expert.photos.length > 0 && (
                            <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {expert.photos.map((photo, idx) => (
                                        <div key={idx} className="aspect-square rounded-lg overflow-hidden border border-slate-100 shadow-sm">
                                            <img
                                                src={photo.photo_url}
                                                alt={`${expert.nom_entreprise} ${idx + 1}`}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* SKILLS / TAGS (Translated) */}
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <h2 className="text-xl font-bold text-[#1F2D3D] mb-6">{dict.signup.step3Title}</h2>

                            {expert.technologies.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                                        <Wrench className="w-4 h-4" /> {dict.home.technologiesFilter}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {expert.technologies.map((t) => (
                                            <Badge key={t.id} variant="secondary" className="bg-slate-100 text-slate-700 px-3 py-1.5 text-sm">
                                                {translateTerm(t.value, locale)}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {expert.interventions_clim.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4" /> {dict.signup.interventionsHeading}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {expert.interventions_clim.map((t) => (
                                            <Badge key={t.id} variant="outline" className="border-slate-200 text-slate-600 px-3 py-1.5 text-sm">
                                                {translateTerm(t.value, locale)}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {expert.batiments.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                                        <Building2 className="w-4 h-4" /> {dict.home.buildingTypeFilter}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {expert.batiments.map((t) => (
                                            <Badge key={t.id} variant="outline" className="border-slate-200 text-slate-600 px-3 py-1.5 text-sm">
                                                {translateTerm(t.value, locale)}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {expert.interventions_etude.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                                        <GraduationCap className="w-4 h-4" /> {dict.signup.interventionsHeading}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {expert.interventions_etude.map((t) => (
                                            <Badge key={t.id} variant="secondary" className="bg-purple-50 text-purple-700 px-3 py-1.5 text-sm">
                                                {translateTerm(t.value, locale)}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {expert.marques.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-3">{dict.signup.brandsHeading}</h3>
                                    <div className="flex flex-wrap gap-4">
                                        {expert.marques.map((marque) => (
                                            <div key={marque.id} title={marque.value}>
                                                <BrandLogo brand={marque.value} size={48} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {expert.certifications && expert.certifications.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-slate-100">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-3">{dict.signup.certificationsHeading}</h3>
                                    <div className="flex flex-wrap items-center gap-4">
                                        {expert.certifications.map((cert) => (
                                            <div key={cert.id} className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100">
                                                <CheckCircle className="w-5 h-5 text-[#D59B2B]" />
                                                <span className="font-semibold text-slate-700 text-sm">
                                                    {translateTerm(cert.value, locale)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* Project Summaries (rendered inline without /entreprise/* links) */}
                        {countryIso !== 'FR' && (
                            <ExpertArticles
                                articles={localizedArticles}
                                expertSlug={expert.slug}
                                expertName={expert.nom_entreprise}
                                locale={locale}
                            />
                        )}
                    </div>

                    {/* RIGHT COLUMN: CONTACT & MAP */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 h-64 relative z-0">
                            <iframe
                                width="100%"
                                height="100%"
                                frameBorder="0"
                                scrolling="no"
                                src={`https://maps.google.com/maps?q=${encodeURIComponent(expert.ville + ", " + expert.pays)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                            />
                        </div>

                        <div className="sticky top-24">
                            <ContactWizard
                                preSelectedExperts={[{
                                    id: expert.id,
                                    nom_entreprise: expert.nom_entreprise,
                                    expert_type: expert.expert_type,
                                    ville: expert.ville
                                }]}
                                triggerButton={
                                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center space-y-4 cursor-pointer hover:shadow-md transition-shadow group">
                                        <div className="w-16 h-16 bg-[#FFF8ED] text-[#D59B2B] rounded-full flex items-center justify-center mx-auto group-hover:bg-[#D59B2B] group-hover:text-white transition-colors">
                                            <Mail className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-[#1F2D3D]">{dict.home.requestQuote}</h3>
                                            <p className="text-sm text-slate-500 mt-1">
                                                {dict.home.freeNoCommitment}
                                            </p>
                                        </div>
                                        <Button className="w-full bg-[#D59B2B] hover:bg-[#b88622] text-white font-bold h-12">
                                            {dict.home.freeQuote}
                                        </Button>
                                    </div>
                                }
                            />

                            <div className="flex justify-center mt-4">
                                {expert.is_labeled && (
                                    <VerifiedExpertBadge size="md" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
