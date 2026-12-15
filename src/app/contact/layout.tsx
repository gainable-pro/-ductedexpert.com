import { Metadata } from 'next';
import { getServerLocale } from '@/lib/server-locale';
import { Locale, getLocalizedAlternates, getLocalizedUrl } from '@/lib/i18n';

const CONTACT_META: Record<Locale, { title: string; desc: string }> = {
    en: {
        title: "Contact Concealed Ducted HVAC Engineering & Accreditation Team | DuctedExpert",
        desc: "Contact DuctedExpert for residential or commercial VRF & concealed ducted air conditioning inquiries, contractor license onboarding, or partnership requests.",
    },
    de: {
        title: "Kontakt — Kanal-Klimatechnik, VRF-Beratung & Fachbetriebs-Aufnahme | DuctedExpert",
        desc: "Kontaktieren Sie DuctedExpert für Projektanfragen zu verdeckten Kanal-Klimaanlagen, TGA-Fachplanung oder die Akkreditierung Ihres Kälte-Klima-Fachbetriebs.",
    },
    es: {
        title: "Contacto — Ingeniería de Conductos, VRF y Alta de Instaladores | DuctedExpert",
        desc: "Contacte con el equipo de DuctedExpert para proyectos de aire acondicionado por conductos, climatización VRF o acreditación de empresas instaladoras.",
    },
    it: {
        title: "Contatti — Climatizzazione Canalizzata, Progettazione VRF e Accreditamento | DuctedExpert",
        desc: "Contatta DuctedExpert per richieste su impianti canalizzati invisibili, studi termotecnici VRF o accreditamento della tua impresa qualificata F-Gas.",
    },
    fi: {
        title: "Yhteystiedot — Kanavailmastointi, LVI-Suunnittelu ja Urakoitsijahaku | DuctedExpert",
        desc: "Ota yhteyttä DuctedExpertiin kanavailmastointi- ja VRF-projekteissa tai hae sertifioiduksi LVI-urakoitsijaksi ja suunnittelutoimistoksi.",
    },
    ar: {
        title: "اتصل بنا — استشارات التكييف المخفي وVRF واعتماد المقاولين | DuctedExpert",
        desc: "تواصل مع فريق DuctedExpert لاستفسارات مشاريع التكييف المخفي (كونسيلد / دكت)، أنظمة VRF المركزية، أو تسجيل واعتماد شركات التكييف والمكاتب الهندسية.",
    },
};

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getServerLocale();
    const m = CONTACT_META[locale] || CONTACT_META.en;
    const canonicalUrl = `https://www.ductedexpert.com${getLocalizedUrl('contact', locale)}`;

    return {
        title: m.title,
        description: m.desc,
        alternates: {
            canonical: canonicalUrl,
            languages: getLocalizedAlternates('contact'),
        },
        openGraph: {
            title: m.title,
            description: m.desc,
            url: canonicalUrl,
            siteName: 'DuctedExpert',
            type: 'website',
        },
    };
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
