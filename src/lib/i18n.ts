export type Locale = 'en' | 'de' | 'fi' | 'es' | 'it' | 'ar';

export const SUPPORTED_LOCALES: Locale[] = ['en', 'de', 'fi', 'es', 'it', 'ar'];
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_LABELS: Record<Locale, { name: string; flag: string; flagCode: string; htmlLang: string; ogLocale: string; dir?: 'ltr' | 'rtl' }> = {
    en: { name: 'English', flag: '🇬🇧', flagCode: 'gb', htmlLang: 'en', ogLocale: 'en_US', dir: 'ltr' },
    de: { name: 'Deutsch', flag: '🇩🇪', flagCode: 'de', htmlLang: 'de', ogLocale: 'de_DE', dir: 'ltr' },
    fi: { name: 'Suomi', flag: '🇫🇮', flagCode: 'fi', htmlLang: 'fi', ogLocale: 'fi_FI', dir: 'ltr' },
    es: { name: 'Español', flag: '🇪🇸', flagCode: 'es', htmlLang: 'es', ogLocale: 'es_ES', dir: 'ltr' },
    it: { name: 'Italiano', flag: '🇮🇹', flagCode: 'it', htmlLang: 'it', ogLocale: 'it_IT', dir: 'ltr' },
    ar: { name: 'العربية', flag: '🇸🇦', flagCode: 'sa', htmlLang: 'ar', ogLocale: 'ar_AR', dir: 'rtl' },
};

export function isValidLocale(val?: string | null): val is Locale {
    return !!val && SUPPORTED_LOCALES.includes(val as Locale);
}

export function withLocalePath(path: string, locale: Locale): string {
    const clean = path.startsWith('/') ? path : `/${path}`;
    // Strip existing locale prefix if present
    const stripped = stripLocalePrefix(clean);
    if (stripped === '/') return `/${locale}`;
    return `/${locale}${stripped}`;
}

export function stripLocalePrefix(pathname: string): string {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length > 0 && isValidLocale(parts[0])) {
        const rest = parts.slice(1).join('/');
        return rest ? `/${rest}` : '/';
    }
    return pathname || '/';
}

export type RouteKey = 
  | 'home'
  | 'airConditioning'
  | 'engineeringOffice'
  | 'verifiedExpert'
  | 'whyDuctedExpert'
  | 'findInstaller'
  | 'termsOfUse'
  | 'termsOfSale'
  | 'legalNotice'
  | 'privacyPolicy'
  | 'cookiesPolicy'
  | 'contact';

/**
 * Direct localized URL slugs per language (English, German, Finnish, Spanish, Italian, Arabic)
 * Direct 200 OK responses, no redirect hops, perfect for Google Search Console & national SEO.
 */
export const LOCALIZED_ROUTES: Record<RouteKey, Record<Locale, string>> = {
  home: {
    en: '',
    de: '',
    fi: '',
    es: '',
    it: '',
    ar: '',
  },
  airConditioning: {
    en: '/air-conditioning',
    de: '/klimaanlage',
    fi: '/ilmastointi',
    es: '/aire-acondicionado',
    it: '/aria-condizionata',
    ar: '/air-conditioning',
  },
  engineeringOffice: {
    en: '/engineering-office',
    de: '/ingenieurbuero',
    fi: '/insinooritoimisto',
    es: '/estudio-de-ingenieria',
    it: '/studio-di-ingegneria',
    ar: '/engineering-office',
  },
  verifiedExpert: {
    en: '/verified-expert',
    de: '/gepruefter-experte',
    fi: '/varmennettu-asiantuntija',
    es: '/experto-verificado',
    it: '/esperto-verificato',
    ar: '/verified-expert',
  },
  whyDuctedExpert: {
    en: '/why-ducted-expert',
    de: '/warum-ducted-expert',
    fi: '/miksi-ducted-expert',
    es: '/por-que-ducted-expert',
    it: '/perche-ducted-expert',
    ar: '/why-ducted-expert',
  },
  findInstaller: {
    en: '/find-installer',
    de: '/installateur-finden',
    fi: '/etsi-asentaja',
    es: '/buscar-instalador',
    it: '/trova-installatore',
    ar: '/find-installer',
  },
  termsOfUse: {
    en: '/terms-of-use',
    de: '/nutzungsbedingungen',
    fi: '/kayttoehdot',
    es: '/condiciones-de-uso',
    it: '/condizioni-d-uso',
    ar: '/terms-of-use',
  },
  termsOfSale: {
    en: '/terms-of-sale',
    de: '/agb',
    fi: '/sopimusehdot',
    es: '/condiciones-de-venta',
    it: '/condizioni-di-vendita',
    ar: '/terms-of-sale',
  },
  legalNotice: {
    en: '/legal-notice',
    de: '/impressum',
    fi: '/oikeudellinen-ilmoitus',
    es: '/aviso-legal',
    it: '/note-legali',
    ar: '/legal-notice',
  },
  privacyPolicy: {
    en: '/privacy-policy',
    de: '/datenschutz',
    fi: '/tietosuoja',
    es: '/politica-de-privacidad',
    it: '/politica-sulla-privacy',
    ar: '/privacy-policy',
  },
  cookiesPolicy: {
    en: '/cookies-policy',
    de: '/cookie-richtlinie',
    fi: '/evastekaytanto',
    es: '/politica-de-cookies',
    it: '/politica-sui-cookie',
    ar: '/cookies-policy',
  },
  contact: {
    en: '/contact',
    de: '/kontakt',
    fi: '/yhteystiedot',
    es: '/contacto',
    it: '/contatti',
    ar: '/contact',
  },
};

export const INTERNAL_ROUTE_PATHS: Record<RouteKey, string> = {
  home: '/',
  airConditioning: '/air-conditioning',
  engineeringOffice: '/engineering-office',
  verifiedExpert: '/verified-expert',
  whyDuctedExpert: '/why-ducted-expert',
  findInstaller: '/find-installer',
  termsOfUse: '/terms-of-use',
  termsOfSale: '/terms-of-sale',
  legalNotice: '/legal-notice',
  privacyPolicy: '/privacy-policy',
  cookiesPolicy: '/cookies-policy',
  contact: '/contact',
};

export function getLocalizedUrl(routeKey: RouteKey, locale: Locale): string {
    const slug = LOCALIZED_ROUTES[routeKey]?.[locale] ?? LOCALIZED_ROUTES[routeKey]?.en ?? '';
    if (!slug) return `/${locale}`;
    return `/${locale}${slug}`;
}

export function findRouteByPath(rawPath: string): { routeKey: RouteKey; internalPath: string; locale?: Locale } | null {
    if (!rawPath) return null;
    const clean = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    const segments = clean.split('/').filter(Boolean);
    let checkLocale: Locale | undefined = undefined;
    let pathToCheck = clean;

    if (segments.length > 0 && isValidLocale(segments[0])) {
        checkLocale = segments[0] as Locale;
        pathToCheck = '/' + segments.slice(1).join('/');
    }

    if (pathToCheck === '' || pathToCheck === '/') {
        return { routeKey: 'home', internalPath: '/', locale: checkLocale };
    }

    // Check localized routes
    for (const [key, mapping] of Object.entries(LOCALIZED_ROUTES) as [RouteKey, Record<Locale, string>][]) {
        for (const [loc, slug] of Object.entries(mapping) as [Locale, string][]) {
            if (slug && slug.toLowerCase() === pathToCheck.toLowerCase()) {
                return { routeKey: key, internalPath: INTERNAL_ROUTE_PATHS[key], locale: checkLocale || loc };
            }
        }
    }

    // Check internal Next.js paths directly
    for (const [key, intPath] of Object.entries(INTERNAL_ROUTE_PATHS) as [RouteKey, string][]) {
        if (intPath && intPath.toLowerCase() === pathToCheck.toLowerCase()) {
            return { routeKey: key, internalPath: intPath, locale: checkLocale };
        }
    }

    // Check legacy aliases
    const legacyKey = LEGACY_ALIASES[pathToCheck.toLowerCase()];
    if (legacyKey) {
        return { routeKey: legacyKey, internalPath: INTERNAL_ROUTE_PATHS[legacyKey], locale: checkLocale };
    }

    return null;
}

export const LEGACY_ALIASES: Record<string, RouteKey> = {
    '/bureau-etude': 'engineeringOffice',
    '/pourquoi-nous': 'whyDuctedExpert',
    '/labels': 'verifiedExpert',
    '/cgu': 'termsOfUse',
    '/cgv': 'termsOfSale',
    '/mentions-legales': 'legalNotice',
    '/politique-confidentialite': 'privacyPolicy',
    '/politique-cookies': 'cookiesPolicy',
};

export function getLegacyRoute(rawPath: string): RouteKey | null {
    if (!rawPath) return null;
    const clean = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    const segments = clean.split('/').filter(Boolean);
    const pathToCheck = (segments.length > 0 && isValidLocale(segments[0]))
        ? '/' + segments.slice(1).join('/')
        : clean;
    return LEGACY_ALIASES[pathToCheck.toLowerCase()] || null;
}

export function getLocalizedAlternates(routeKey: RouteKey) {
    const base = 'https://www.ductedexpert.com';
    const m = LOCALIZED_ROUTES[routeKey];
    return {
        'en': `${base}/en${m.en}`,
        'de': `${base}/de${m.de}`,
        'es': `${base}/es${m.es}`,
        'it': `${base}/it${m.it}`,
        'fi': `${base}/fi${m.fi}`,
        'ar': `${base}/ar${m.ar}`,
        'x-default': `${base}/en${m.en}`,
    };
}

export function getAlternatesUrls(pathname: string) {
    const route = findRouteByPath(pathname);
    if (route) {
        return getLocalizedAlternates(route.routeKey);
    }
    const base = 'https://www.ductedexpert.com';
    const clean = stripLocalePrefix(pathname);
    const suffix = clean === '/' ? '' : clean;
    return {
        'en': `${base}/en${suffix}`,
        'de': `${base}/de${suffix}`,
        'es': `${base}/es${suffix}`,
        'it': `${base}/it${suffix}`,
        'fi': `${base}/fi${suffix}`,
        'ar': `${base}/ar${suffix}`,
        'x-default': `${base}/en${suffix}`,
    };
}

/**
 * Canonical DB value translations across all 6 supported languages.
 */
export const DB_VALUE_TRANSLATIONS: Record<string, Record<Locale, string>> = {
    // Technologies
    "Gainable": {
        en: "Concealed Ducted Air Conditioning",
        de: "Verdeckte Kanal-Klimaanlage",
        fi: "Piilotettu Kanavailmastointi",
        es: "Aire Acondicionado por Conductos",
        it: "Climatizzazione Canalizzata Invisibile",
        ar: "تكييف مخفي (كونسيلد / دكت)"
    },
    "Climatisation Gainable": {
        en: "Concealed Ducted Air Conditioning",
        de: "Kanal-Klimaanlage",
        fi: "Kanavailmastointi",
        es: "Aire Acondicionado por Conductos",
        it: "Climatizzazione Canalizzata Invisibile",
        ar: "تكييف مخفي (كونسيلد / دكت)"
    },
    "Climatisation gainable": {
        en: "Concealed Ducted Air Conditioning",
        de: "Kanal-Klimaanlage",
        fi: "Kanavailmastointi",
        es: "Aire Acondicionado por Conductos",
        it: "Climatizzazione Canalizzata Invisibile",
        ar: "تكييف مخفي (كونسيلد / دكت)"
    },
    "PAC Air-Air": {
        en: "Air-to-Air Heat Pump",
        de: "Luft-Luft-Wärmepumpe",
        fi: "Ilma-ilmalämpöpumppu",
        es: "Bomba de Calor Aire-Aire",
        it: "Pompa di Calore Aria-Aria",
        ar: "مضخة حرارية هواء-هواء"
    },
    "PAC Air-Eau": {
        en: "Air-to-Water Heat Pump",
        de: "Luft-Wasser-Wärmepumpe",
        fi: "Ilma-vesilämpöpumppu",
        es: "Bomba de Calor Aire-Agua (Aerotermia)",
        it: "Pompa di Calore Aria-Acqua",
        ar: "مضخة حرارية هواء-ماء"
    },
    "VRV": {
        en: "VRV System",
        de: "VRV-System",
        fi: "VRV-järjestelmä",
        es: "Sistema VRV",
        it: "Sistema VRV",
        ar: "نظام VRV"
    },
    "DRV": {
        en: "VRF System",
        de: "VRF-System",
        fi: "VRF-järjestelmä",
        es: "Sistema VRF",
        it: "Sistema VRF",
        ar: "نظام VRF / تدفق متغير"
    },
    "CTA": {
        en: "Air Handling Unit (AHU)",
        de: "Raumlufttechnische Anlage (RLT)",
        fi: "Ilmanvaihtokone (IV-kone)",
        es: "Unidad de Tratamiento de Aire (UTA)",
        it: "Unità di Trattamento Aria (UTA)",
        ar: "وحدة مناولة الهواء (AHU)"
    },
    "Console": {
        en: "Floor Console Unit",
        de: "Truhengerät",
        fi: "Lattiamalli",
        es: "Consola de Suelo",
        it: "Console a Pavimento",
        ar: "وحدة كونسول أرضية"
    },
    "Cassette": {
        en: "Ceiling Cassette",
        de: "Deckenkassette",
        fi: "Kattokasetti",
        es: "Cassette de Techo",
        it: "Cassetta a Soffitto",
        ar: "كاسيت سقفي"
    },
    "PAC CO2": {
        en: "CO2 Heat Pump",
        de: "CO2-Wärmepumpe",
        fi: "CO2-lämpöpumppu",
        es: "Bomba de Calor CO2",
        it: "Pompa di Calore CO2",
        ar: "مضخة حرارية CO2"
    },
    "PAC Eau Glacée": {
        en: "Chilled Water System (Chiller)",
        de: "Kaltwassersatz (Chiller)",
        fi: "Vedenjäähdytin (Chiller)",
        es: "Enfriadora de Agua (Chiller)",
        it: "Gruppo Frigorifero (Chiller)",
        ar: "نظام مياه مثلجة (تشيلر)"
    },
    "Split": {
        en: "Single Split System",
        de: "Single-Split-Klimaanlage",
        fi: "Split-ilmalämpöpumppu",
        es: "Split Mural",
        it: "Climatizzatore Split",
        ar: "مكيف سبليت جداري"
    },
    "Multi-Split": {
        en: "Multi-Split System",
        de: "Multi-Split-Klimaanlage",
        fi: "Multi-Split-järjestelmä",
        es: "Sistema Multi-Split",
        it: "Sistema Multi-Split",
        ar: "نظام متعدد السبليت"
    },

    // Building types (Batiments)
    "Maison Individuelle": {
        en: "Single-Family Home / Villa",
        de: "Einfamilienhaus / Villa",
        fi: "Omakotitalo / Huvila",
        es: "Vivienda Unifamiliar / Chalet",
        it: "Casa Indipendente / Villa",
        ar: "فيلا سكنية / منزل مستقل"
    },
    "Appartement": {
        en: "Apartment / Flat",
        de: "Wohnung / Apartment",
        fi: "Kerrostaloasunto",
        es: "Apartamento / Piso",
        it: "Appartamento",
        ar: "شقة سكنية"
    },
    "Immeuble Collectif": {
        en: "Residential Building",
        de: "Mehrfamilienhaus / Wohngebäude",
        fi: "Asuinkerrostalo",
        es: "Edificio Residencial",
        it: "Condominio / Edificio Residenziale",
        ar: "مبنى سكني / عمارة"
    },
    "Locaux Professionnels": {
        en: "Commercial Offices",
        de: "Büro- & Gewerberäume",
        fi: "Toimitilat & Toimistot",
        es: "Oficinas y Locales Profesionales",
        it: "Uffici e Locali Professionali",
        ar: "مكاتب ومقرات إدارية"
    },
    "Commerces": {
        en: "Retail & Shops",
        de: "Einzelhandel & Geschäfte",
        fi: "Liiketilat & Myymälät",
        es: "Comercios y Tiendas",
        it: "Negozi e Attività Commerciali",
        ar: "محلات ومراكز تجارية"
    },
    "Industrie": {
        en: "Industrial Facilities",
        de: "Industrieanlagen",
        fi: "Teollisuustilat",
        es: "Naves Industriales",
        it: "Impianti Industriali",
        ar: "منشآت ومستودعات صناعية"
    },
    "Hôtellerie / Restauration": {
        en: "Hotels & Restaurants",
        de: "Hotellerie & Gastronomie",
        fi: "Hotellit & Ravintolat",
        es: "Hotelería y Restauración",
        it: "Hotel e Ristorazione",
        ar: "فنادق ومطاعم"
    },
    "Santé (Hôpitaux, Cliniques)": {
        en: "Healthcare (Hospitals, Clinics)",
        de: "Gesundheitswesen (Kliniken, Praxen)",
        fi: "Terveydenhuolto (Sairaalat, Klinikat)",
        es: "Salud (Hospitales, Clínicas)",
        it: "Sanità (Ospedali, Cliniche)",
        ar: "مستشفيات ومراكز صحية"
    },

    // Interventions Climatisation
    "Installation": {
        en: "Installation & Commissioning",
        de: "Installation & Inbetriebnahme",
        fi: "Asennus & Käyttöönotto",
        es: "Instalación y Puesta en Marcha",
        it: "Installazione e Messa in Servizio",
        ar: "توريد وتركيب وتشغيل"
    },
    "Dimensionnement": {
        en: "System Sizing & Load Calculation",
        de: "Dimensionierung & Heiz-/Kühllast",
        fi: "Mitoitus & Teholaskenta",
        es: "Dimensionamiento y Cálculo de Cargas",
        it: "Dimensionamento Impianto",
        ar: "حساب الأحمال وتصميم المنظومة"
    },
    "Dépannage": {
        en: "Repair & Troubleshooting",
        de: "Reparatur & Störungsdienst",
        fi: "Huolto & Vikakorjaus",
        es: "Reparación y Averías",
        it: "Riparazione e Assistenza",
        ar: "إصلاح وصيانة طارئة"
    },
    "Nettoyage & Entretien": {
        en: "Maintenance & Servicing",
        de: "Wartung & Reinigung",
        fi: "Puhdistus & Vuosihuolto",
        es: "Mantenimiento y Limpieza",
        it: "Manutenzione e Sanificazione",
        ar: "تنظيف وصيانة دورية"
    },
    "Étude de faisabilité": {
        en: "Feasibility Study",
        de: "Machbarkeitsstudie",
        fi: "Toteutettavuustutkimus",
        es: "Estudio de Viabilidad",
        it: "Studio di Fattibilità",
        ar: "دراسة الجدوى الفنية"
    },
    "Audit Énergétique": {
        en: "Energy Audit",
        de: "Energieaudit",
        fi: "Energiakatselmus",
        es: "Auditoría Energética",
        it: "Diagnosi Energetica",
        ar: "تدقيق فني وكفاءة الطاقة"
    },
    "Audits Énergétiques": {
        en: "Energy Audits",
        de: "Energieaudits",
        fi: "Energiakatselmukset",
        es: "Auditorías Energéticas",
        it: "Diagnosi Energetiche",
        ar: "تدقيق كفاءة الطاقة"
    },
    "Autre": {
        en: "Other",
        de: "Sonstiges",
        fi: "Muu",
        es: "Otro",
        it: "Altro",
        ar: "أخرى"
    },

    // Interventions Bureau d'étude
    "Études Thermiques": {
        en: "Thermal Engineering Studies",
        de: "Thermische Berechnungen & Studien",
        fi: "Lämpötekniset Laskelmat",
        es: "Estudios Térmicos",
        it: "Studi Termotecnici",
        ar: "دراسات واستشارات هندسية حرارية"
    },
    "RE2020": {
        en: "Energy Efficiency & Building Compliance",
        de: "GEG / Energieeffizienz-Nachweis",
        fi: "Energiatehokkuusmääräykset",
        es: "Certificación y Normativa Energética",
        it: "Conformità Energetica Edilizia",
        ar: "كفاءة الطاقة والامتثال للمواصفات"
    },
    "Dimensionnement CVC": {
        en: "HVAC Duct & Load Sizing",
        de: "HLK- & Kanalnetz-Dimensionierung",
        fi: "LVI- ja Kanavistomitoitus",
        es: "Dimensionamiento HVAC y Conductos",
        it: "Dimensionamento HVAC e Canali",
        ar: "حساب الأحمال وتصميم شبكات الدكت"
    },
    "Calculs & Plans": {
        en: "CAD / BIM Drawings & Calculations",
        de: "CAD / BIM-Planung & Berechnungen",
        fi: "CAD / BIM-suunnitelmat & Laskelmat",
        es: "Cálculos y Planos CAD / BIM",
        it: "Calcoli e Progetti CAD / BIM",
        ar: "مخططات تنفيذية CAD / BIM وحسابات"
    },
    "Simulations Techniques": {
        en: "Dynamic Thermal Simulations",
        de: "Thermische Gebäudesimulation",
        fi: "Dynaamiset Lämpösimuloinnit",
        es: "Simulaciones Térmicas Dinámicas",
        it: "Simulazioni Termiche Dinamiche",
        ar: "محاكاة حرارية ديناميكية"
    },
    "Maîtrise d'Œuvre (MOE)": {
        en: "Project Management & Supervision",
        de: "Bauleitung & Fachbauüberwachung",
        fi: "Projektinjohto & Valvonta",
        es: "Dirección de Obra y Proyectos",
        it: "Direzione Lavori e Progettazione",
        ar: "إشراف هندسي وإدارة مشاريع"
    },

    // Certifications
    "RGE QualiPAC": {
        en: "Certified Heat Pump Installer",
        de: "Zertifizierter Wärmepumpen-Fachbetrieb",
        fi: "Sertifioitu Lämpöpumppuasentaja",
        es: "Instalador Certificado de Bombas de Calor",
        it: "Installatore Certificato Pompe di Calore",
        ar: "مقاول معتمد للمضخات الحرارية"
    },
    "Capacité Fluides Frigorigènes": {
        en: "F-Gas / Refrigerant Handling Certified",
        de: "Kälteschein / F-Gase-Zertifizierung",
        fi: "Kylmäainelupa (Tukes / F-kaasu)",
        es: "Certificado de Gases Fluorados",
        it: "Patentino Frigoristi (F-Gas)",
        ar: "شهادة التعامل مع وسائط التبريد (F-Gas)"
    },

    // Expert types
    "cvc_climatisation": {
        en: "Ducted HVAC & Air Conditioning Contractor",
        de: "Fachbetrieb für Klima- & Wärmepumpentechnik",
        fi: "LVI- ja Ilmastointiurakoitsija",
        es: "Empresa Instaladora de Climatización",
        it: "Azienda Installatrice Climatizzazione & HVAC",
        ar: "مقاول تكييف مركزي ومضخات حرارية"
    },
    "bureau_detude": {
        en: "HVAC & Thermal Engineering Office",
        de: "Ingenieurbüro für TGA & Klimatechnik",
        fi: "LVI- ja Lämpösuunnittelutoimisto",
        es: "Ingeniería Térmica y Oficina Técnica HVAC",
        it: "Studio Termotecnico e Progettazione HVAC",
        ar: "مكتب دراسات واستشارات هندسية حرارية"
    },

    // Countries
    "France": { en: "France", de: "Frankreich", fi: "Ranska", es: "Francia", it: "Francia",
        ar: "فرنسا" },
    "Suisse": { en: "Switzerland", de: "Schweiz", fi: "Sveitsi", es: "Suiza", it: "Svizzera",
        ar: "سويسرا" },
    "Switzerland": { en: "Switzerland", de: "Schweiz", fi: "Sveitsi", es: "Suiza", it: "Svizzera",
        ar: "سويسرا" },
    "Belgique": { en: "Belgium", de: "Belgien", fi: "Belgia", es: "Bélgica", it: "Belgio",
        ar: "بلجيكا" },
    "Belgium": { en: "Belgium", de: "Belgien", fi: "Belgia", es: "Bélgica", it: "Belgio",
        ar: "بلجيكا" },
    "Maroc": { en: "Morocco", de: "Marokko", fi: "Marokko", es: "Marruecos", it: "Marocco",
        ar: "المغرب" },
    "Morocco": { en: "Morocco", de: "Marokko", fi: "Marokko", es: "Marruecos", it: "Marocco",
        ar: "المغرب" },
    "United Kingdom": { en: "United Kingdom", de: "Vereinigtes Königreich", fi: "Yhdistynyt kuningaskunta", es: "Reino Unido", it: "Regno Unito",
        ar: "المملكة المتحدة" },
    "United States": { en: "United States", de: "USA", fi: "Yhdysvallat", es: "Estados Unidos", it: "Stati Uniti",
        ar: "الولايات المتحدة" },
    "Germany": { en: "Germany", de: "Deutschland", fi: "Saksa", es: "Alemania", it: "Germania",
        ar: "ألمانيا" },
    "Finland": { en: "Finland", de: "Finnland", fi: "Suomi", es: "Finlandia", it: "Finlandia",
        ar: "فنلندا" },
    "Spain": { en: "Spain", de: "Spanien", fi: "Espanja", es: "España", it: "Spagna",
        ar: "إسبانيا" },
    "Italy": { en: "Italy", de: "Italien", fi: "Italia", es: "Italia", it: "Italia",
        ar: "إيطاليا" },
    "Canada": { en: "Canada", de: "Kanada", fi: "Kanada", es: "Canadá", it: "Canada",
        ar: "كندا" },
    "Saudi Arabia": { en: "Saudi Arabia", de: "Saudi-Arabien", fi: "Saudi-Arabia", es: "Arabia Saudita", it: "Arabia Saudita", ar: "المملكة العربية السعودية" },
    "United Arab Emirates": { en: "United Arab Emirates", de: "Vereinigte Arabische Emirate", fi: "Arabiemiirikunnat", es: "Emiratos Árabes Unidos", it: "Emirati Arabi Uniti", ar: "الإمارات العربية المتحدة" },
    "Qatar": { en: "Qatar", de: "Katar", fi: "Qatar", es: "Catar", it: "Qatar", ar: "قطر" },
    "Australia": { en: "Australia", de: "Australien", fi: "Australia", es: "Australia", it: "Australia",
        ar: "أستراليا" },
};

export function translateTerm(term: string, locale: Locale): string {
    if (!term) return term;
    const entry = DB_VALUE_TRANSLATIONS[term];
    if (entry && entry[locale]) return entry[locale];

    const lower = term.trim().toLowerCase();
    for (const [k, v] of Object.entries(DB_VALUE_TRANSLATIONS)) {
        if (k.toLowerCase() === lower && v[locale]) {
            return v[locale];
        }
    }

    if (lower.includes('gainable')) {
        return DB_VALUE_TRANSLATIONS["Gainable"][locale];
    }

    return term;
}

export const INTERNATIONAL_COUNTRIES = [
    { value: "France", code: "fr", flag: "🇫🇷" },
    { value: "United Kingdom", code: "gb", flag: "🇬🇧" },
    { value: "United States", code: "us", flag: "🇺🇸" },
    { value: "Canada", code: "ca", flag: "🇨🇦" },
    { value: "Germany", code: "de", flag: "🇩🇪" },
    { value: "Switzerland", code: "ch", flag: "🇨🇭" },
    { value: "Belgium", code: "be", flag: "🇧🇪" },
    { value: "Spain", code: "es", flag: "🇪🇸" },
    { value: "Italy", code: "it", flag: "🇮🇹" },
    { value: "Finland", code: "fi", flag: "🇫🇮" },
    { value: "Morocco", code: "ma", flag: "🇲🇦" },
    { value: "Saudi Arabia", code: "sa", flag: "🇸🇦" },
    { value: "United Arab Emirates", code: "ae", flag: "🇦🇪" },
    { value: "Qatar", code: "qa", flag: "🇶🇦" },
    { value: "Australia", code: "au", flag: "🇦🇺" },
];

export const DICTIONARY: Record<Locale, {
    siteName: string;
    nav: {
        experts: string;
        climatisation: string;
        bureauEtude: string;
        verifiedExpert: string;
        whyUs: string;
        careers: string;
        contact: string;
        proSpace: string;
        myAccount: string;
        dashboard: string;
        publicProfile: string;
        logout: string;
        loginTitle: string;
        email: string;
        password: string;
        rememberMe: string;
        signIn: string;
        signingIn: string;
        forgotPassword: string;
        noAccount: string;
        createAccount: string;
    };
    home: {
        metaTitle: string;
        metaDesc: string;
        filterLabel: string;
        showFilters: string;
        hideFilters: string;
        expertTypeFilter: string;
        hvacCompany: string;
        engineeringOffice: string;
        technologiesFilter: string;
        buildingTypeFilter: string;
        countryFilter: string;
        cityPlaceholder: string;
        searchBtn: string;
        nearbyExperts: string;
        loadingExperts: string;
        viewProfile: string;
        freeQuote: string;
        selectedPros: string;
        freeNoCommitment: string;
        requestQuote: string;
        maxSelectionAlert: string;
        geoBadge: string;
        geoTitle: string;
        geoText: string;
        geoCheck1: string;
        geoCheck2: string;
        geoCheck3: string;
        seoMainTitle: string;
        seoBlock1Title: string;
        seoBlock1Text: string;
        seoBlock2Title: string;
        seoBlock2Text: string;
        seoBlock3Title: string;
        seoBlock3Text: string;
        seoBlock4Title: string;
        seoBlock4Text: string;
        faqTitle: string;
        faq: { question: string; answer: string }[];
    };
    climatisationPage: {
        metaTitle: string;
        metaDesc: string;
        heroTitle1: string;
        heroTitle2: string;
        heroSubtitleHighlight: string;
        heroSubtitleRest: string;
        findExpertBtn: string;
        becomeMemberBtn: string;
        freeQuotesNote: string;
        sectionWhyTitle: string;
        sectionWhyText: string;
        benefits: { title: string; desc: string }[];
    };
    bureauPage: {
        metaTitle: string;
        metaDesc: string;
        heroTitle1: string;
        heroTitle2: string;
        heroLead: string;
        heroDesc: string;
        findOfficeBtn: string;
        joinOfficeBtn: string;
        roleTitle: string;
        roleText: string;
        roleQuote: string;
        studiesTitle: string;
        studiesList: string[];
    };
    signup: {
        metaTitle: string;
        metaDesc: string;
        visionTitle: string;
        visionP1: string;
        visionP2: string;
        visionBoxTitle: string;
        visionBullets: string[];
        promoBanner: string;
        chooseTitle1: string;
        chooseTitleHighlight: string;
        chooseTitle2: string;
        chooseSubtitle: string;
        zeroCommissionBadge: string;
        recommendedBadge: string;
        freeLabel: string;
        first100Badge: string;
        yearly: string;
        monthly: string;
        perYearExclTax: string;
        perMonthExclTax: string;
        privilegeRate: string;
        partnerOfferBadge: string;
        partnerOfferSubtitle: string;
        partnerOfferTextBefore: string;
        partnerOfferDiscountBold: string;
        partnerOfferTextMiddle: string;
        partnerOfferBaseRateBold: string;
        commitmentTitleYearly: string;
        commitmentTitleMonthly: string;
        commitmentCancelYearly: string;
        commitmentCancelMonthly: string;
        selectOfferBtn: string;
        selectExpertOfferBtn: string;
        selectedBtn: string;
        officeCardTitle: string;
        officeCardSub: string;
        officeFeatures: string[];
        hvacCardTitle: string;
        hvacCardSub: string;
        hvacFeatures: string[];
        step1Title: string;
        step1Badge: string;
        step2Badge: string;
        fast2StepBadge: string;
        fast2StepText: string;
        advisorBoxBold: string;
        advisorBoxText: string;
        advisorCallIncluded: string;
        noCardImmediateNote: string;
        paymentCanceledTitle: string;
        paymentCanceledText: string;
        autoConnectedBadge: string;
        confirmationEmailSentTitle: string;
        confirmationEmailSentText: string;
        nextStepBold: string;
        nextStepText: string;
        goToProSpaceBtn: string;
        verifyingPaymentTitle: string;
        verifyingPaymentText: string;
        paymentPendingTitle: string;
        paymentPendingHelp: string;
        backToSignupBtn: string;
        paymentSuccessTitle: string;
        paymentSuccessSubtitle: string;
        repNameLabel: string;
        emailLabel: string;
        phoneLabel: string;
        passwordLabel: string;
        confirmPasswordLabel: string;
        step2Title: string;
        countryLabel: string;
        companyIdLabel: string;
        companyIdPlaceholder: string;
        companyNameLabel: string;
        taxNumberLabel: string;
        addressLabel: string;
        postalCodePlaceholder: string;
        cityPlaceholder: string;
        descriptionLabel: string;
        descriptionPlaceholder: string;
        step3Title: string;
        buildingsHeading: string;
        technologiesHeading: string;
        interventionsHeading: string;
        brandsHeading: string;
        certificationsHeading: string;
        summaryTitle: string;
        selectedPlanLabel: string;
        subtotalExclTax: string;
        vatLabel: string;
        totalInclTax: string;
        noHiddenRenewal: string;
        instantVisibility: string;
        techSupportIncluded: string;
        promoCodeLabel: string;
        submitFreeBtn: string;
        submitPayBtn: string;
        secureStripeNote: string;
        termsAcceptNote: string;
        requiredFieldsAlert: string;
        passwordMismatchAlert: string;
        successTitle: string;
        successText: string;
        backHomeBtn: string;
    };
    footer: {
        legalNotice: string;
        privacyPolicy: string;
        cookiesPolicy: string;
        termsOfUse: string;
        termsOfSale: string;
        findInstaller: string;
        whyDuctedExpert: string;
        contact: string;
        proSpace: string;
        rightsReserved: string;
    };
}> = {
    en: {
        siteName: "DuctedExpert.com",
        nav: {
            experts: "Our Experts",
            climatisation: "Air Conditioning & Heating",
            bureauEtude: "Engineering Office",
            verifiedExpert: "Verified Expert",
            whyUs: "Why DuctedExpert",
            careers: "Careers",
            contact: "Contact",
            proSpace: "Pro Portal",
            myAccount: "My Account",
            dashboard: "Go to Dashboard",
            publicProfile: "View Public Profile",
            logout: "Sign Out",
            loginTitle: "Professional Login",
            email: "Email",
            password: "Password",
            rememberMe: "Remember me",
            signIn: "Sign In",
            signingIn: "Signing in...",
            forgotPassword: "Forgot password?",
            noAccount: "Don't have an account?",
            createAccount: "Register Now",
        },
        home: {
            metaTitle: "Concealed Ducted Air Conditioning & VRF Central HVAC — Licensed Contractors | DuctedExpert",
            metaDesc: "Connect directly with licensed HVAC contractors and central MEP engineering offices for concealed ducted air conditioning, VRF/VRV multi-zone climate systems, and static-pressure load design. 0% commission.",
            filterLabel: "Filters:",
            showFilters: "Show",
            hideFilters: "Hide",
            expertTypeFilter: "Expert Type",
            hvacCompany: "Licensed Concealed Ducted HVAC Contractor",
            engineeringOffice: "Central HVAC & MEP Load Design Office",
            technologiesFilter: "Technologies",
            buildingTypeFilter: "Building Type",
            countryFilter: "Country",
            cityPlaceholder: "City, region, postal code...",
            searchBtn: "Search",
            nearbyExperts: "Licensed Concealed Ducted HVAC & VRF Contractors",
            loadingExperts: "Loading specialists...",
            viewProfile: "View Profile",
            freeQuote: "Direct Project Quote",
            selectedPros: "Selected Specialists",
            freeNoCommitment: "0% Commission • Direct Engineer Contact",
            requestQuote: "Request a Quote",
            maxSelectionAlert: "You can select up to 5 professionals maximum.",
            geoBadge: "International Concealed HVAC & VRF Engineering Directory",
            geoTitle: "How to Commission Concealed Ducted Air Conditioning & Multi-Zone VRF Systems",
            geoText: "DuctedExpert connects residential architects, villa owners, and commercial operators directly with licensed HVAC contractors and MEP engineering offices specializing in concealed ceiling plenums, VRF/VRV multi-zone climate systems, and BTU static-pressure load calculations.",
            geoCheck1: "Licensed F-Gas / EPA HVAC Contractors",
            geoCheck2: "0% Commission • Zero Lead Resale",
            geoCheck3: "BTU & Static Pressure Load Engineering",
            seoMainTitle: "Concealed Ducted Air Conditioning, Central HVAC Engineering & VRF Multi-Zone Climate Systems",
            seoBlock1Title: "Concealed ceiling plenums and linear slot diffuser architecture",
            seoBlock1Text: "Eliminate wall-mounted indoor units with low-profile horizontal ducted air handlers concealed inside ceiling soffits, acoustic plenums below 21 dB(A), and room-by-room motorized zone dampers.",
            seoBlock2Title: "VRF / VRV multi-zone inverter climate engineering",
            seoBlock2Text: "Compare licensed mechanical contractors delivering Variable Refrigerant Flow (VRF/VRV), cold-climate central ducted heat pumps, chilled-water fan coils, and commercial Air Handling Units (AHU).",
            seoBlock3Title: "BTU thermal load & static pressure ductwork design",
            seoBlock3Text: "Partner with independent HVAC engineering consultancies for Manual J/D or EN 12831 load calculations, external static pressure balancing, and CAD/BIM execution schematics.",
            seoBlock4Title: "Direct contractor matching with 0% broker markup",
            seoBlock4Text: "Submit your project specifications directly to vetted local HVAC specialists across the UK, US, Canada, Europe, and the Gulf with zero middleman commissions.",
            faqTitle: "Frequently Asked Questions: Ducted Air Conditioning & Heat Pumps",
            faq: [
                {
                    question: "What is ducted air conditioning and what are its advantages?",
                    answer: "Ducted air conditioning is a concealed reversible heating and cooling system. The indoor unit is hidden in a false ceiling or attic and distributes conditioned air through discreet grilles, offering whisper-quiet acoustics and seamless interior aesthetics."
                },
                {
                    question: "How do I find a qualified HVAC installer or engineering office on DuctedExpert.com?",
                    answer: "Use our interactive map and search filters to sort specialists by technology (ducted AC, heat pump, VRV/VRF), building type (villa, apartment, commercial office, hotel), and city."
                },
                {
                    question: "How much does a ducted air conditioning installation cost?",
                    answer: "Installation costs typically range between €80 and €150 per m² depending on zoning controls, heat pump capacity, ductwork complexity, and equipment brand (Daikin, Mitsubishi, Toshiba, Panasonic, LG)."
                },
                {
                    question: "Is requesting a quote on DuctedExpert.com completely free?",
                    answer: "Yes. Requesting quotes and contacting HVAC contractors or engineering offices through DuctedExpert.com is 100% free with zero commission added to your quote."
                }
            ]
        },
        climatisationPage: {
            metaTitle: "Ducted Air Conditioning & Reversible Heat Pump Installers | DuctedExpert.com",
            metaDesc: "Find a specialized installer for concealed ducted air conditioning, air-to-air & air-to-water heat pumps, and VRV/VRF climate systems. Free quotes.",
            heroTitle1: "FIND YOUR CERTIFIED",
            heroTitle2: "DUCTED AIR CONDITIONING & HEAT PUMP INSTALLER",
            heroSubtitleHighlight: "The international reference platform",
            heroSubtitleRest: "connecting you with top HVAC contractors and climate control specialists.",
            findExpertBtn: "Find an Expert",
            becomeMemberBtn: "Join DuctedExpert.com Network",
            freeQuotesNote: "Free quotes • Direct contact with zero commission",
            sectionWhyTitle: "Why choose concealed ducted air conditioning & heat pumps?",
            sectionWhyText: "Ducted air conditioning combines year-round thermal comfort (heating in winter, cooling in summer) with invisible architectural integration and room-by-room smart zoning.",
            benefits: [
                { title: "Invisible Aesthetics", desc: "Only slim linear diffusers or discreet grilles are visible in your ceilings or walls." },
                { title: "Acoustic Comfort", desc: "The fan coil unit is installed away from living spaces for whisper-quiet operation." },
                { title: "Room-by-Room Zoning", desc: "Independent smart thermostats in every room optimize comfort and cut energy consumption." }
            ]
        },
        bureauPage: {
            metaTitle: "HVAC & Thermal Engineering Offices: Duct Sizing & Load Calculations | DuctedExpert.com",
            metaDesc: "Find an HVAC and thermal engineering office for ducted air conditioning design, heat load calculations, CAD/BIM plans, and energy audits.",
            heroTitle1: "HVAC & THERMAL",
            heroTitle2: "ENGINEERING OFFICES",
            heroLead: "Optimize thermal comfort, reduce energy consumption, and secure your HVAC installations from new builds to major renovations.",
            heroDesc: "Thermal load calculations, duct network sizing, VRV/VRF schematics, ventilation, and energy audits: connect with specialized HVAC engineering firms.",
            findOfficeBtn: "Find an Engineering Office",
            joinOfficeBtn: "Register as an Engineering Office",
            roleTitle: "What does an HVAC & thermal engineering office do?",
            roleText: "An HVAC engineering office analyzes your building envelope, accurately sizes heating, cooling, and ventilation equipment, designs balanced ductwork with low acoustic pressure, and ensures regulatory compliance.",
            roleQuote: "\"The goal: maximum indoor comfort with minimum energy consumption and reliable, long-lasting installations.\"",
            studiesTitle: "Which engineering studies can our experts perform?",
            studiesList: [
                "Heating & cooling thermal load calculations",
                "Ducted air conditioning & airflow network sizing",
                "VRV / VRF, heat pump & hydronic system design",
                "2D/3D CAD & BIM execution drawings",
                "Energy audits & building efficiency compliance",
                "Project supervision & commissioning support"
            ]
        },
        signup: {
            metaTitle: "Pro Registration - Join DuctedExpert.com | HVAC & Engineering Network",
            metaDesc: "Join DuctedExpert.com as a ducted air conditioning contractor or HVAC engineering office. Receive direct qualified leads with 0% commission.",
            visionTitle: "OUR VISION",
            visionP1: "The HVAC market has evolved rapidly. Between expensive ad campaigns and lead-reselling platforms that send the same request to ten competitors, high-quality contractors need a transparent platform built on expertise.",
            visionP2: "DuctedExpert.com connects clients directly with qualified HVAC contractors and thermal engineering offices—without middlemen or commissions.",
            visionBoxTitle: "DuctedExpert.com was built to deliver:",
            visionBullets: [
                "Direct visibility for specialized HVAC & ducted AC professionals,",
                "Qualified project requests sent directly to your company,",
                "0% commission on your quotes and installations,",
                "Powerful SEO & AI tools to showcase your projects internationally."
            ],
            promoBanner: "⚡ HVAC EXPERT PRIVILEGE OFFER: €1,200 EXCL. TAX / YEAR INSTEAD OF €1,550 • €350 INSTANT DISCOUNT",
            chooseTitle1: "Choose the plan that will",
            chooseTitleHighlight: "accelerate",
            chooseTitle2: "your business",
            chooseSubtitle: "Grow your international & local visibility with our dedicated directory profile, interactive map, and integrated SEO tools.",
            zeroCommissionBadge: "Verified & Secure Platform • 0% commission on your leads",
            recommendedBadge: "Recommended",
            freeLabel: "Free",
            first100Badge: "For the first 100 offices",
            yearly: "Annual",
            monthly: "Monthly",
            perYearExclTax: " / year excl. tax",
            perMonthExclTax: " / month excl. tax",
            privilegeRate: "Privilege Rate",
            partnerOfferBadge: "PARTNER PRIVILEGE OFFER",
            partnerOfferSubtitle: "Guaranteed preferential annual rate",
            partnerOfferTextBefore: "Enjoy an instant ",
            partnerOfferDiscountBold: "-€350 discount",
            partnerOfferTextMiddle: " off the base rate of ",
            partnerOfferBaseRateBold: "€1,550 excl. tax / year",
            commitmentTitleYearly: "Renewable annual subscription.",
            commitmentTitleMonthly: "12-month renewable commitment.",
            commitmentCancelYearly: "Cancellation possible 1 month before the anniversary date.",
            commitmentCancelMonthly: "Cancellation possible 1 month before the end of the contract.",
            selectOfferBtn: "Choose this plan",
            selectExpertOfferBtn: "Choose Expert Plan",
            selectedBtn: "Selected",
            officeCardTitle: "Engineering Office",
            officeCardSub: "For HVAC & thermal engineering firms",
            officeFeatures: [
                "0% commission on client contacts",
                "0 lead reselling",
                "Visibility on DuctedExpert.com",
                "Dedicated company page",
                "10 SEO-optimized articles / month",
                "Expanded nationwide & international service area",
                "AI Assistant: Full content generation",
                "Standard SEO optimization",
                "Unlimited leads & contacts",
                "Dedicated HVAC & Thermal Engineering category"
            ],
            hvacCardTitle: "HVAC & Air Conditioning Company",
            hvacCardSub: "For ducted AC & heat pump installers",
            hvacFeatures: [
                "0% commission on client contacts",
                "0 lead reselling",
                "Live SEO Audit & Competitor Analysis Tool",
                "Real & measurable SEO priority",
                "Premium placement (Site + Interactive Map)",
                "Visible Verified Expert badge (Trust)",
                "10 SEO-optimized articles / month",
                "AI Assistant: Full content generation",
                "Qualified installation-focused leads",
                "Clients choose you directly",
                "All platform features included"
            ],
            step1Title: "Your Information",
            step1Badge: "Step 1 / 2",
            step2Badge: "Step 2 / 2",
            fast2StepBadge: "Fast 2-Step Registration",
            fast2StepText: "Complete your registration in under 2 minutes: one of our advisors will call you afterwards to write your complete company profile and configure all your professional details.",
            advisorBoxBold: "Dedicated onboarding included:",
            advisorBoxText: "as soon as your registration is finalized, one of our advisors will call you to write your complete presentation and configure your technical specialties.",
            advisorCallIncluded: "Dedicated advisor call for profile writing & setup",
            noCardImmediateNote: "No Credit Card required • Immediate activation",
            paymentCanceledTitle: "⚠️ Your payment was not finalized",
            paymentCanceledText: "No amount was charged and no incomplete account was created. You can resume your registration freely below, or contact our team at contact@ductedexpert.com if you experienced a card issue.",
            autoConnectedBadge: "You are automatically signed in to your account",
            confirmationEmailSentTitle: "📩 Confirmation email sent:",
            confirmationEmailSentText: "a confirmation email has just been sent to your inbox by DuctedExpert.com.",
            nextStepBold: "Recommended next step:",
            nextStepText: "access your Pro Portal right now to finalize your company profile (upload your logo, project photos, service area, and publish your first SEO articles).",
            goToProSpaceBtn: "Complete my profile in my Pro Portal ➜",
            verifyingPaymentTitle: "Activating your account...",
            verifyingPaymentText: "Validating your Stripe payment, creating your expert profile, and signing you into your Pro Portal automatically.",
            paymentPendingTitle: "Payment verification pending",
            paymentPendingHelp: "Our team has been automatically notified. Need help? Contact us at contact@ductedexpert.com.",
            backToSignupBtn: "Back to Registration",
            paymentSuccessTitle: "Registration & Payment Confirmed!",
            paymentSuccessSubtitle: "Thank you! Your subscription is active and your DuctedExpert.com account is now live.",
            repNameLabel: "Representative Full Name",
            emailLabel: "Professional Email",
            phoneLabel: "Phone Number",
            passwordLabel: "Password",
            confirmPasswordLabel: "Confirm Password",
            step2Title: "Your Company",
            countryLabel: "Country",
            companyIdLabel: "Company Registration / Business ID (Optional)",
            companyIdPlaceholder: "Registration number, VAT or Tax ID",
            companyNameLabel: "Company Name",
            taxNumberLabel: "VAT / Tax Number (Optional)",
            addressLabel: "Street Address",
            postalCodePlaceholder: "Postal / ZIP Code",
            cityPlaceholder: "City",
            descriptionLabel: "Company Description",
            descriptionPlaceholder: "Describe your HVAC expertise, services, and service area...",
            step3Title: "Technical Expertise & Filters",
            buildingsHeading: "Building Types Served",
            technologiesHeading: "HVAC Technologies Installed",
            interventionsHeading: "Services & Interventions",
            brandsHeading: "Brands Installed",
            certificationsHeading: "Certifications & Qualifications",
            summaryTitle: "Order Summary",
            selectedPlanLabel: "Selected Plan",
            subtotalExclTax: "Subtotal (Excl. Tax)",
            vatLabel: "VAT (20%)",
            totalInclTax: "Total (Incl. Tax)",
            noHiddenRenewal: "No hidden automatic renewal",
            instantVisibility: "Immediate visibility upon validation",
            techSupportIncluded: "Dedicated technical support included",
            promoCodeLabel: "Partner / Promo Code (Optional)",
            submitFreeBtn: "Activate my Free Plan (No Card)",
            submitPayBtn: "Pay & Validate",
            secureStripeNote: "Secure payment powered by Stripe",
            termsAcceptNote: "By validating, you accept our Terms of Service and Privacy Policy.",
            requiredFieldsAlert: "Please fill in all required fields (*).",
            passwordMismatchAlert: "Passwords do not match.",
            successTitle: "Engineering Office Registration Confirmed!",
            successText: "Welcome! Your Engineering Office registration on DuctedExpert.com is confirmed. One of our DuctedExpert.com advisors will contact you shortly to assist you.",
            backHomeBtn: "Back to Home"
        },
        footer: {
            legalNotice: "Legal Notice",
            privacyPolicy: "Privacy Policy",
            cookiesPolicy: "Cookie Policy",
            termsOfUse: "Terms of Use",
            termsOfSale: "Pro Terms of Sale",
            findInstaller: "Find an HVAC Installer",
            whyDuctedExpert: "Why DuctedExpert.com",
            contact: "Contact",
            proSpace: "Pro Portal",
            rightsReserved: "All rights reserved."
        }
    },
    de: {
        siteName: "DuctedExpert.com",
        nav: {
            experts: "Unsere Experten",
            climatisation: "Klimaanlagen & Wärmepumpen",
            bureauEtude: "Ingenieurbüro (TGA)",
            verifiedExpert: "Geprüfter Experte",
            whyUs: "Warum DuctedExpert",
            careers: "Karriere",
            contact: "Kontakt",
            proSpace: "Profi-Bereich",
            myAccount: "Mein Konto",
            dashboard: "Zum Dashboard",
            publicProfile: "Öffentliches Profil",
            logout: "Abmelden",
            loginTitle: "Profi-Login",
            email: "E-Mail",
            password: "Passwort",
            rememberMe: "Angemeldet bleiben",
            signIn: "Anmelden",
            signingIn: "Anmeldung...",
            forgotPassword: "Passwort vergessen?",
            noAccount: "Noch kein Konto?",
            createAccount: "Konto erstellen",
        },
        home: {
            metaTitle: "Kanal-Klimaanlage & Verdeckte Klimatechnik — VRF & TGA-Fachbetriebe | DuctedExpert",
            metaDesc: "Zertifizierte Kälteanlagenbauer und TGA-Fachplanungsbüros für Kanal-Klimaanlagen, verdeckte VRF/VRV-Zonensysteme und Kühllastberechnung. 0 % Provision & Direktkontakt.",
            filterLabel: "Filter:",
            showFilters: "Anzeigen",
            hideFilters: "Ausblenden",
            expertTypeFilter: "Experten-Typ",
            hvacCompany: "Zertifizierter Kälteanlagenbauer & Klima-Fachbetrieb",
            engineeringOffice: "TGA-Fachplanungsbüro für Klimatechnik",
            technologiesFilter: "Technologien",
            buildingTypeFilter: "Gebäudetyp",
            countryFilter: "Land",
            cityPlaceholder: "Stadt, Postleitzahl, Region...",
            searchBtn: "Suchen",
            nearbyExperts: "Zertifizierte Kälteanlagenbauer & TGA-Fachplaner",
            loadingExperts: "Fachbetriebe werden geladen...",
            viewProfile: "Profil ansehen",
            freeQuote: "Direktangebot",
            selectedPros: "Ausgewählte Fachbetriebe",
            freeNoCommitment: "0 % Provision • Direkter Fachkontakt",
            requestQuote: "Projekt anfragen",
            maxSelectionAlert: "Sie können maximal 5 Fachbetriebe auswählen.",
            geoBadge: "Internationales Fachverzeichnis • Verdeckte Klimatechnik & TGA",
            geoTitle: "Kanal-Klimaanlagen, VRF-Zonensysteme & TGA-Fachplanung ohne Vermittlerprovision",
            geoText: "DuctedExpert vernetzt Bauherren, Architekten und Gewerbebetriebe direkt mit zertifizierten Kälteanlagenbauern und TGA-Ingenieurbüros für Zwischendecken-Kanalklimageräte, VRF/VRV-Mehrzonensysteme und normgerechte Heiz-/Kühllastauslegung.",
            geoCheck1: "Zertifizierte Kälteanlagenbauer (F-Gase)",
            geoCheck2: "0 % Provision • Kein Lead-Weiterverkauf",
            geoCheck3: "Normgerechte TGA-Kanalnetzplanung",
            seoMainTitle: "Kanal-Klimaanlage, Verdeckte Klimatechnik & VRF/VRV-Zonensysteme",
            seoBlock1Title: "Experten für Kanal-Klimaanlagen und unsichtbare Klimasysteme",
            seoBlock1Text: "DuctedExpert.com vernetzt Sie direkt mit Fachbetrieben für verdeckte Decken-Klimaanlagen, Einzelraumregelung und energieeffiziente Raumklimatisierung.",
            seoBlock2Title: "Spezialisten für Wärmepumpen und moderne Heizsysteme",
            seoBlock2Text: "Finden Sie qualifizierte Installateure für Luft-Luft- und Luft-Wasser-Wärmepumpen, Multi-Split, VRV/VRF-Anlagen und RLT-Lüftungsgeräte.",
            seoBlock3Title: "TGA-Ingenieurbüros für Klimatechnik und Wärmeschutz",
            seoBlock3Text: "Beauftragen Sie spezialisierte Ingenieurbüros für Heiz- und Kühllastberechnungen, Kanalnetzdimensionierung und energetische Fachplanung.",
            seoBlock4Title: "Direkte Anfrage ohne Vermittlungsgebühren",
            seoBlock4Text: "Wählen Sie bis zu 5 Fachbetriebe aus und fordern Sie direkt kostenlose Angebote für Ihr Projekt an.",
            faqTitle: "Häufig gestellte Fragen (FAQ): Kanal-Klimaanlagen & Wärmepumpen",
            faq: [
                {
                    question: "Was ist eine Kanal-Klimaanlage und welche Vorteile bietet sie?",
                    answer: "Eine Kanal-Klimaanlage ist ein unsichtbares Heiz- und Kühlsystem. Das Innengerät wird in der Zwischendecke verborgen und verteilt die temperierte Luft geräuscharm über dezente Luftauslässe in jedem Raum."
                },
                {
                    question: "Wie finde ich einen Kälte-Klima-Fachbetrieb oder ein TGA-Ingenieurbüro auf DuctedExpert.com?",
                    answer: "Nutzen Sie unsere Karte und Suchfilter nach Technologie (Kanal-Klimaanlage, Wärmepumpe, VRV/VRF), Gebäudetyp und Standort."
                },
                {
                    question: "Was kostet die Installation einer Kanal-Klimaanlage?",
                    answer: "Die Kosten liegen meist zwischen 80 € und 150 € pro m², abhängig von Zonenregelung, Leistung und Hersteller (Daikin, Mitsubishi, Toshiba, Panasonic)."
                },
                {
                    question: "Ist die Angebotsanfrage auf DuctedExpert.com kostenlos?",
                    answer: "Ja, die Kontaktaufnahme und Angebotsanfrage bei unseren Fachbetrieben und Ingenieurbüros ist zu 100 % kostenlos und unverbindlich."
                }
            ]
        },
        climatisationPage: {
            metaTitle: "Kanal-Klimaanlage & Wärmepumpe Installation | DuctedExpert.com",
            metaDesc: "Finden Sie Ihren Fachbetrieb für Kanal-Klimaanlagen, reversible Wärmepumpen und VRV/VRF-Systeme. Kostenlose Angebote von Kälte-Klima-Experten.",
            heroTitle1: "FINDEN SIE IHREN FACHBETRIEB FÜR",
            heroTitle2: "KANAL-KLIMAANLAGEN & WÄRMEPUMPEN",
            heroSubtitleHighlight: "Die internationale Referenzplattform",
            heroSubtitleRest: "für zertifizierte Kälte-Klima-Fachbetriebe und Wärmepumpen-Spezialisten.",
            findExpertBtn: "Experten finden",
            becomeMemberBtn: "Mitglied bei DuctedExpert.com werden",
            freeQuotesNote: "Kostenlose & unverbindliche Angebote",
            sectionWhyTitle: "Warum eine Kanal-Klimaanlage oder reversible Wärmepumpe wählen?",
            sectionWhyText: "Kanal-Klimaanlagen vereinen ganzjährigen Komfort (Heizen im Winter, Kühlen im Sommer) mit unsichtbarer Integration in der Zwischendecke.",
            benefits: [
                { title: "Unsichtbares Design", desc: "Nur dezente Lüftungsgitter oder Schlitzdurchlässe sind in Decke oder Wand sichtbar." },
                { title: "Flüsterleiser Betrieb", desc: "Das Gebläse sitzt außerhalb der Wohnräume für höchsten akustischen Komfort." },
                { title: "Einzelraumregelung", desc: "Smarte Thermostate regeln die Temperatur in jedem Raum individuell und sparen Energie." }
            ]
        },
        bureauPage: {
            metaTitle: "TGA-Ingenieurbüro für Klimatechnik & Wärmepumpen | DuctedExpert.com",
            metaDesc: "Finden Sie ein TGA-Ingenieurbüro für Heiz- und Kühllastberechnung, Kanalnetz-Dimensionierung, CAD/BIM-Planung und Energieaudits.",
            heroTitle1: "INGENIEURBÜRO FÜR",
            heroTitle2: "TGA, KLIMA- & WÄRMETECHNIK",
            heroLead: "Komfort optimieren, Energieverbrauch senken, Anlagen sicher planen: Unsere Ingenieurbüros begleiten Neubau- und Sanierungsprojekte.",
            heroDesc: "Thermische Berechnungen, Dimensionierung von Heizungs-, Klima- und Lüftungssystemen sowie CAD/BIM-Fachplanung nach Maß.",
            findOfficeBtn: "Ingenieurbüro finden",
            joinOfficeBtn: "Als Ingenieurbüro registrieren",
            roleTitle: "Welche Aufgaben übernimmt ein TGA-Ingenieurbüro?",
            roleText: "Das Ingenieurbüro analysiert Ihr Gebäude, berechnet Heiz- und Kühllasten exakt, dimensioniert Klimageräte und Kanalnetze und prüft die Einhaltung aller Energieeffizienz-Vorgaben.",
            roleQuote: "„Das Ziel: Maximaler Komfort bei minimalem Energieverbrauch und dauerhaft zuverlässige Anlagen.“",
            studiesTitle: "Welche Fachplanungen bieten unsere Ingenieurbüros an?",
            studiesList: [
                "Heiz- und Kühllastberechnungen",
                "Dimensionierung von Kanal-Klimaanlagen & Lüftungsnetzen",
                "Auslegung von Wärmepumpen & VRV/VRF-Systemen",
                "CAD- & BIM-Ausführungspläne",
                "Energieaudits & Effizienznachweise",
                "Fachbauleitung & Projektbegleitung"
            ]
        },
        signup: {
            metaTitle: "Profi-Registrierung - DuctedExpert.com | Klima- & TGA-Netzwerk",
            metaDesc: "Registrieren Sie Ihren Kälte-Klima-Fachbetrieb oder Ihr TGA-Ingenieurbüro auf DuctedExpert.com. Direkte Kundenanfragen ohne Provision.",
            visionTitle: "UNSERE VISION",
            visionP1: "Der HLK- und Klimamarkt verändert sich rasant. Zwischen teurer Online-Werbung und Lead-Portalen, die dieselbe Anfrage mehrfach verkaufen, brauchen qualifizierte Fachbetriebe eine faire Plattform.",
            visionP2: "DuctedExpert.com bringt Bauherren und Unternehmen direkt mit spezialisierten Klima-Fachbetrieben und Ingenieurbüros zusammen.",
            visionBoxTitle: "DuctedExpert.com steht für:",
            visionBullets: [
                "Gezielte Sichtbarkeit für Kälte-Klima-Fachbetriebe & TGA-Planer,",
                "Qualifizierte Kundenanfragen direkt an Ihr Unternehmen,",
                "0 % Provision auf Ihre Aufträge,",
                "Leistungsstarke SEO- & Dashboard-Tools für Ihre Reichweite."
            ],
            promoBanner: "⚡ VORTEILSANGEBOT KLIMA-EXPERTE: 1.200 € NETTO / JAHR STATT 1.550 € • 350 € SOFORTRABATT",
            chooseTitle1: "Wählen Sie das Paket für Ihr",
            chooseTitleHighlight: "Wachstum",
            chooseTitle2: "",
            chooseSubtitle: "Steigern Sie Ihre Sichtbarkeit mit einem optimierten Unternehmensprofil, interaktiver Karte und integrierten SEO-Tools.",
            zeroCommissionBadge: "Geprüfte & sichere Plattform • 0 % Provision auf Kundenkontakte",
            recommendedBadge: "Empfohlen",
            freeLabel: "Kostenlos",
            first100Badge: "Für die ersten 100 Büros",
            yearly: "Jährlich",
            monthly: "Monatlich",
            perYearExclTax: " / Jahr zzgl. MwSt.",
            perMonthExclTax: " / Monat zzgl. MwSt.",
            privilegeRate: "Vorzugspreis",
            partnerOfferBadge: "PARTNER-VORZUGSANGEBOT",
            partnerOfferSubtitle: "Garantierter jährlicher Vorzugstarif",
            partnerOfferTextBefore: "Profitieren Sie von ",
            partnerOfferDiscountBold: "-350 € Sofortrabatt",
            partnerOfferTextMiddle: " auf den Grundpreis von ",
            partnerOfferBaseRateBold: "1.550 € zzgl. MwSt. / Jahr",
            commitmentTitleYearly: "Verlängerbares Jahresabonnement.",
            commitmentTitleMonthly: "12 Monate Laufzeit, verlängerbar.",
            commitmentCancelYearly: "Kündigung bis 1 Monat vor dem Jahrestag möglich.",
            commitmentCancelMonthly: "Kündigung bis 1 Monat vor Vertragsende möglich.",
            selectOfferBtn: "Dieses Angebot wählen",
            selectExpertOfferBtn: "Experten-Angebot wählen",
            selectedBtn: "Ausgewählt",
            officeCardTitle: "Ingenieurbüro (TGA)",
            officeCardSub: "Für TGA- & Thermik-Planungsbüros",
            officeFeatures: [
                "0 % Provision auf Kontakte",
                "0 Weiterverkauf von Kontakten",
                "Sichtbarkeit auf DuctedExpert.com",
                "Eigene Unternehmensseite",
                "Erstellung von 10 SEO-Artikeln / Monat",
                "Erweitertes landes- & internationales Einsatzgebiet",
                "KI-Assistent: Vollständige Inhaltserstellung",
                "Standard-SEO",
                "Unbegrenzte Leads & Kontakte",
                "Zugang zur TGA- & Klimatechnik-Fachkategorie"
            ],
            hvacCardTitle: "Klima- & Wärmepumpen-Fachbetrieb",
            hvacCardSub: "Für Installateure von Klimaanlagen & Wärmepumpen",
            hvacFeatures: [
                "0 % Provision auf Kontakte",
                "0 Weiterverkauf von Kontakten",
                "Live-SEO-Audit & Wettbewerbsanalyse-Tool",
                "Echte und messbare SEO-Priorität",
                "Premium-Platzierung (Website + Karte)",
                "Sichtbares Experten-Abzeichen (Vertrauen)",
                "Erstellung von 10 SEO-Artikeln / Monat",
                "KI-Assistent: Vollständige Inhaltserstellung",
                "Qualifizierte Installations-Leads",
                "Der Kunde wählt selbst",
                "Alle Funktionen inklusive"
            ],
            step1Title: "Ihre Kontaktdaten",
            step1Badge: "Schritt 1 / 2",
            step2Badge: "Schritt 2 / 2",
            fast2StepBadge: "Schnelle Registrierung in 2 Schritten",
            fast2StepText: "Schließen Sie Ihre Registrierung in weniger als 2 Minuten ab: Einer unserer Berater ruft Sie anschließend an, um Ihr vollständiges Unternehmensprofil zu verfassen und Ihre Fachangaben einzurichten.",
            advisorBoxBold: "Persönliche Betreuung inklusive:",
            advisorBoxText: "Sobald Ihre Registrierung abgeschlossen ist, ruft Sie einer unserer Berater an, um Ihre Unternehmenspräsentation zu erstellen und Ihre technischen Fachgebiete einzupflegen.",
            advisorCallIncluded: "Anruf eines persönlichen Beraters für Profilerstellung & Infos",
            noCardImmediateNote: "Keine Kreditkarte erforderlich • Sofortige Aktivierung",
            paymentCanceledTitle: "⚠️ Ihre Zahlung wurde nicht abgeschlossen",
            paymentCanceledText: "Es wurde kein Betrag abgebucht und kein unvollständiges Konto erstellt. Sie können Ihre Registrierung unten jederzeit fortsetzen oder uns unter contact@ductedexpert.com kontaktieren.",
            autoConnectedBadge: "Sie sind automatisch in Ihrem Konto angemeldet",
            confirmationEmailSentTitle: "📩 Bestätigungs-E-Mail gesendet:",
            confirmationEmailSentText: "Eine Bestätigungs-E-Mail von DuctedExpert.com wurde soeben an Ihr Postfach gesendet.",
            nextStepBold: "Empfohlener nächster Schritt:",
            nextStepText: "Öffnen Sie jetzt Ihren Profi-Bereich, um Ihr Unternehmensprofil zu vervollständigen (Logo, Projektfotos, Einsatzgebiet und erste SEO-Artikel).",
            goToProSpaceBtn: "Profil in meinem Profi-Bereich fertigstellen ➜",
            verifyingPaymentTitle: "Ihr Konto wird aktiviert...",
            verifyingPaymentText: "Überprüfung Ihrer Stripe-Zahlung, Erstellung Ihres Expertenprofils und automatische Anmeldung in Ihrem Profi-Bereich.",
            paymentPendingTitle: "Zahlungsüberprüfung ausstehend",
            paymentPendingHelp: "Unser Team wurde automatisch informiert. Bei Fragen erreichen Sie uns unter contact@ductedexpert.com.",
            backToSignupBtn: "Zurück zur Registrierung",
            paymentSuccessTitle: "Registrierung & Zahlung bestätigt!",
            paymentSuccessSubtitle: "Vielen Dank! Ihr Abonnement ist aktiviert und Ihr Expertenkonto auf DuctedExpert.com ist jetzt einsatzbereit.",
            repNameLabel: "Vor- und Nachname des Ansprechpartners",
            emailLabel: "Geschäftliche E-Mail",
            phoneLabel: "Telefonnummer",
            passwordLabel: "Passwort",
            confirmPasswordLabel: "Passwort bestätigen",
            step2Title: "Ihr Unternehmen",
            countryLabel: "Land",
            companyIdLabel: "Handelsregister- / Unternehmensnummer (Optional)",
            companyIdPlaceholder: "z. B. HRB-Nummer oder Steuernummer",
            companyNameLabel: "Firmenname",
            taxNumberLabel: "USt-IdNr. (Optional)",
            addressLabel: "Straße und Hausnummer",
            postalCodePlaceholder: "Postleitzahl",
            cityPlaceholder: "Stadt",
            descriptionLabel: "Unternehmensbeschreibung",
            descriptionPlaceholder: "Beschreiben Sie Ihre Leistungen, Schwerpunkte und Ihr Einsatzgebiet...",
            step3Title: "Technische Fachgebiete & Filter",
            buildingsHeading: "Gebäudetypen",
            technologiesHeading: "Installierte Technologien",
            interventionsHeading: "Leistungen & Services",
            brandsHeading: "Installierte Marken",
            certificationsHeading: "Zertifizierungen",
            summaryTitle: "Zusammenfassung",
            selectedPlanLabel: "Gewähltes Paket",
            subtotalExclTax: "Zwischensumme (Netto)",
            vatLabel: "MwSt. (20%)",
            totalInclTax: "Gesamtbetrag (Brutto)",
            noHiddenRenewal: "Keine versteckte automatische Verlängerung",
            instantVisibility: "Sofortige Sichtbarkeit nach Freischaltung",
            techSupportIncluded: "Technischer Support inklusive",
            promoCodeLabel: "Partner- / Aktionscode (Optional)",
            submitFreeBtn: "Kostenloses Paket aktivieren (ohne Karte)",
            submitPayBtn: "Bezahlen & Bestätigen",
            secureStripeNote: "Sichere Zahlung über Stripe",
            termsAcceptNote: "Mit dem Absenden akzeptieren Sie unsere AGB und Datenschutzbestimmungen.",
            requiredFieldsAlert: "Bitte füllen Sie alle Pflichtfelder (*) aus.",
            passwordMismatchAlert: "Die Passwörter stimmen nicht überein.",
            successTitle: "Registrierung als Ingenieurbüro bestätigt!",
            successText: "Willkommen! Ihre Registrierung auf DuctedExpert.com wurde gespeichert. Einer unserer DuctedExpert.com-Berater wird sich in Kürze telefonisch bei Ihnen melden.",
            backHomeBtn: "Zur Startseite"
        },
        footer: {
            legalNotice: "Impressum",
            privacyPolicy: "Datenschutz",
            cookiesPolicy: "Cookie-Richtlinie",
            termsOfUse: "Nutzungsbedingungen",
            termsOfSale: "AGB für Profis",
            findInstaller: "Fachbetrieb finden",
            whyDuctedExpert: "Warum DuctedExpert.com",
            contact: "Kontakt",
            proSpace: "Profi-Bereich",
            rightsReserved: "Alle Rechte vorbehalten."
        }
    },
    fi: {
        siteName: "DuctedExpert.com",
        nav: {
            experts: "Asiantuntijat",
            climatisation: "Ilmastointi & Lämpöpumput",
            bureauEtude: "LVI-Suunnittelutoimisto",
            verifiedExpert: "Varmennettu Asiantuntija",
            whyUs: "Miksi DuctedExpert",
            careers: "Urat",
            contact: "Ota yhteyttä",
            proSpace: "Ammattilaisille",
            myAccount: "Oma tili",
            dashboard: "Hallintapaneeli",
            publicProfile: "Julkinen profiili",
            logout: "Kirjaudu ulos",
            loginTitle: "Ammattilaisen kirjautuminen",
            email: "Sähköposti",
            password: "Salasana",
            rememberMe: "Muista minut",
            signIn: "Kirjaudu sisään",
            signingIn: "Kirjaudutaan...",
            forgotPassword: "Unohtuiko salasana?",
            noAccount: "Eikö sinulla ole tiliä?",
            createAccount: "Luo tili",
        },
        home: {
            metaTitle: "Kanavailmastointi & Piilotetut Lämpöpumppujärjestelmät — LVI-Urakoitsijat | DuctedExpert",
            metaDesc: "Sertifioidut LVI-urakoitsijat ja suunnittelutoimistot kanavailmastointiin, piilotettuihin VRF-lämpöpumppujärjestelmiin ja ilmavirtojen mitoitukseen. 0 % välityspalkkio.",
            filterLabel: "Suodattimet:",
            showFilters: "Näytä",
            hideFilters: "Piilota",
            expertTypeFilter: "Asiantuntijatyyppi",
            hvacCompany: "Sertifioitu Kanavailmastointi- ja LVI-Urakoitsija",
            engineeringOffice: "LVI- ja Lämpötekninen Suunnittelutoimisto",
            technologiesFilter: "Teknologiat",
            buildingTypeFilter: "Rakennustyyppi",
            countryFilter: "Maa",
            cityPlaceholder: "Kaupunki, postinumero, alue...",
            searchBtn: "Hae",
            nearbyExperts: "Sertifioidut Kanavailmastoinnin ja VRF-Järjestelmien Urakoitsijat",
            loadingExperts: "Ladataan asiantuntijoita...",
            viewProfile: "Katso profiili",
            freeQuote: "Suora Tarjous",
            selectedPros: "Valitut ammattilaiset",
            freeNoCommitment: "0 % Provisio • Suora Yhteys",
            requestQuote: "Pyydä tarjous",
            maxSelectionAlert: "Voit valita enintään 5 ammattilaista.",
            geoBadge: "Kansainvälinen Kanavailmastointi- ja LVI-Suunnitteluhakemisto",
            geoTitle: "Kanavailmastoinnin, VRF-Monivyöhykejärjestelmien ja LVI-Suunnittelun Suora Tilauskanava",
            geoText: "DuctedExpert yhdistää rakennuttajat, arkkitehdit ja kiinteistönomistajat suoraan Tukes-pätevöityihin LVI-urakoitsijoihin ja suunnittelutoimistoihin alakattoon piilotettavien kanavalämpöpumppujen ja VRF-järjestelmien toteutukseen.",
            geoCheck1: "Tukes- ja F-Kaasusertifioidut Urakoitsijat",
            geoCheck2: "0 % Provisio • Ei Liidien Jälleenmyyntiä",
            geoCheck3: "Tarkka Staattisen Paineen Kanavamitoitus",
            seoMainTitle: "Kanavailmastointi, Piilotetut Lämpöpumppujärjestelmät ja LVI-Suunnittelu",
            seoBlock1Title: "Kanavailmastoinnin ja piilotettujen järjestelmien asiantuntijat",
            seoBlock1Text: "DuctedExpert.com auttaa löytämään ammattilaiset alakattoon piilotettaviin kanavailmastointeihin ja huonekohtaiseen lämpötilansäätöön.",
            seoBlock2Title: "Ilmalämpöpumput ja ilma-vesilämpöpumput",
            seoBlock2Text: "Vertaile asennusliikkeitä, jotka ovat erikoistuneet ilma-ilma- ja ilma-vesilämpöpumppuihin, VRV/VRF-järjestelmiin sekä ilmanvaihtokoneisiin.",
            seoBlock3Title: "LVI-suunnittelutoimistot ja energiatehokkuus",
            seoBlock3Text: "Ota yhteyttä LVI-insinööritoimistoihin teholaskentaa, kanavistomitoitusta, CAD/BIM-suunnittelua ja energiakatselmuksia varten.",
            seoBlock4Title: "Suora tarjouspyyntö ilman välikäsiä",
            seoBlock4Text: "Valitse enintään 5 yritystä ja pyydä maksuton tarjous suoraan ilman piilokuluja.",
            faqTitle: "Usein Kysytyt Kysymykset: Kanavailmastointi & Lämpöpumput",
            faq: [
                {
                    question: "Mikä on kanavailmastointi ja mitkä ovat sen edut?",
                    answer: "Kanavailmastointi on alakattoon tai ullakolle piilotettu lämmitys- ja jäähdytysjärjestelmä, joka jakaa ilman huomaamattomien säleikköjen kautta hiljaisesti ja tasaisesti."
                },
                {
                    question: "Miten löydän LVI-asentajan tai suunnittelutoimiston DuctedExpert.com-sivustolta?",
                    answer: "Käytä karttaa ja suodattimia valitaksesi teknologian (kanavailmastointi, lämpöpumppu, VRV/VRF), rakennustyypin ja paikkakunnan."
                },
                {
                    question: "Paljonko kanavailmastoinnin asennus maksaa?",
                    answer: "Hinta on tyypillisesti 80–150 € / m² riippuen vyöhykesäädöstä, laitetehosta ja merkistä (Daikin, Mitsubishi, Toshiba, Panasonic)."
                },
                {
                    question: "Onko tarjouksen pyytäminen ilmaista?",
                    answer: "Kyllä, tarjouspyynnön lähettäminen yrityksille on täysin ilmaista eikä sido sinua mihinkään."
                }
            ]
        },
        climatisationPage: {
            metaTitle: "Kanavailmastointi & Lämpöpumppu Asennus | DuctedExpert.com",
            metaDesc: "Löydä ammattitaitoinen asentaja kanavailmastoinnille, ilmalämpöpumpulle ja VRV/VRF-järjestelmille. Pyydä ilmainen tarjous.",
            heroTitle1: "LÖYDÄ ASIANTUNTEVA",
            heroTitle2: "KANAVAILMASTOINNIN & LÄMPÖPUMPPUJEN ASENTAJA",
            heroSubtitleHighlight: "Kansainvälinen asiantuntija-alusta",
            heroSubtitleRest: "joka yhdistää sinut parhaisiin LVI- ja jäähdytysalan ammattilaisiin.",
            findExpertBtn: "Etsi asiantuntija",
            becomeMemberBtn: "Liity DuctedExpert.com-verkostoon",
            freeQuotesNote: "Ilmaiset tarjoukset ilman sitoutumista",
            sectionWhyTitle: "Miksi valita kanavailmastointi ja lämpöpumppu?",
            sectionWhyText: "Kanavailmastointi tarjoaa ympärivuotisen mukavuuden (lämmitys talvella, viilennys kesällä) täysin huomaamattomasti ja hiljaisesti.",
            benefits: [
                { title: "Huomaamaton ulkonäkö", desc: "Vain tyylikkäät tulo- ja poistoilmasäleiköt näkyvät katossa tai seinässä." },
                { title: "Hiljainen käyntiääni", desc: "Sisäyksikkö sijoitetaan asuintilojen ulkopuolelle alakattoon tai tekniseen tilaan." },
                { title: "Huonekohtainen säätö", desc: "Älykkäät termostaatit säätävät jokaisen huoneen lämpötilan erikseen ja säästävät energiaa." }
            ]
        },
        bureauPage: {
            metaTitle: "LVI-Suunnittelutoimisto & Lämpötekniikka | DuctedExpert.com",
            metaDesc: "Löydä LVI-suunnittelutoimisto kanavailmastoinnin mitoitukseen, lämpöhäviölaskentaan, CAD/BIM-suunnitteluun ja energiakatselmuksiin.",
            heroTitle1: "LVI- JA LÄMPÖTEKNINEN",
            heroTitle2: "SUUNNITTELUTOIMISTO",
            heroLead: "Optimoi sisäilmasto, pienennä energiankulutusta ja varmista toimiva LVI-järjestelmä uudiskohteissa ja saneerauksissa.",
            heroDesc: "Lämpötekniset laskelmat, lämmitys-, jäähdytys- ja ilmanvaihtojärjestelmien mitoitus sekä CAD/BIM-suunnittelu räätälöidysti.",
            findOfficeBtn: "Etsi LVI-suunnittelutoimisto",
            joinOfficeBtn: "Rekisteröidy suunnittelutoimistoksi",
            roleTitle: "Mitä LVI- ja lämpösuunnittelutoimisto tekee?",
            roleText: "LVI-suunnittelutoimisto analysoi rakennuksen, mitoittaa lämmitys-, jäähdytys- ja ilmanvaihtolaitteet oikein ja varmistaa energiatehokkuusmääräysten täyttymisen.",
            roleQuote: "\"Tavoite: maksimaalinen asumismukavuus mahdollisimman pienellä energiankulutuksella.\"",
            studiesTitle: "Mitä suunnittelupalveluita asiantuntijamme tarjoavat?",
            studiesList: [
                "Lämmitys- ja jäähdytysteholaskelmat",
                "Kanavailmastoinnin ja ilmanvaihdon mitoitus",
                "Lämpöpumppu- ja VRV/VRF-järjestelmäsuunnittelu",
                "CAD- ja BIM-toteutuspiirustukset",
                "Energiakatselmukset ja energiasimuloinnit",
                "Projektinjohto ja tekninen valvonta"
            ]
        },
        signup: {
            metaTitle: "Ammattilaisen Rekisteröityminen - DuctedExpert.com | LVI-Verkosto",
            metaDesc: "Liity DuctedExpert.com-verkostoon LVI-urakoitsijana tai suunnittelutoimistona. Vastaanota suoria tarjouspyyntöjä 0 % provisiolla.",
            visionTitle: "MEIDÄN VISIOMME",
            visionP1: "Talotekniikka- ja LVI-markkina on muuttunut. Kalliiden mainoskampanjoiden ja liidejä kymmenelle kilpailijalle myyvien palveluiden sijaan ammattilaiset ansaitsevat reilun alustan.",
            visionP2: "DuctedExpert.com yhdistää asiakkaat suoraan LVI-asennusliikkeisiin ja suunnittelutoimistoihin ilman välikäsiä.",
            visionBoxTitle: "DuctedExpert.com tarjoaa ammattilaisille:",
            visionBullets: [
                "Kansainvälinen ja paikallinen näkyvyys LVI-ammattilaisille,",
                "Laadukkaat tarjouspyynnöt suoraan yrityksellesi,",
                "0 % provisio tarjouksista ja urakoista,",
                "Tehokkaat SEO- ja hallintatyökalut."
            ],
            promoBanner: "⚡ LVI-ASIANTUNTIJAN ETUTARJOUS: 1 200 € ALV 0% / VUOSI (NORM. 1 550 €) • 350 € ALENNUS",
            chooseTitle1: "Valitse yrityksesi",
            chooseTitleHighlight: "kasvua",
            chooseTitle2: "vauhdittava paketti",
            chooseSubtitle: "Kasvata näkyvyyttäsi omalla yritysprofiililla, interaktiivisella kartalla ja SEO-työkaluilla.",
            zeroCommissionBadge: "Turvallinen alusta • 0 % provisio asiakaskontakteista",
            recommendedBadge: "Suositeltu",
            freeLabel: "Ilmainen",
            first100Badge: "100 ensimmäiselle toimistolle",
            yearly: "Vuosi",
            monthly: "Kuukausi",
            perYearExclTax: " / vuosi (alv 0%)",
            perMonthExclTax: " / kk (alv 0%)",
            privilegeRate: "Etuhinta",
            partnerOfferBadge: "KUMPPANIN ETUTARJOUS",
            partnerOfferSubtitle: "Taattu edullinen vuosihinta",
            partnerOfferTextBefore: "Hyödynnä ",
            partnerOfferDiscountBold: "-350 € välitön alennus",
            partnerOfferTextMiddle: " normaalihinnasta ",
            partnerOfferBaseRateBold: "1 550 € (alv 0%) / vuosi",
            commitmentTitleYearly: "Uusiutuva vuositilaus.",
            commitmentTitleMonthly: "12 kuukauden uusiutuva sopimus.",
            commitmentCancelYearly: "Irtisanominen mahdollista 1 kk ennen vuosipäivää.",
            commitmentCancelMonthly: "Irtisanominen mahdollista 1 kk ennen sopimuskauden päättymistä.",
            selectOfferBtn: "Valitse tämä paketti",
            selectExpertOfferBtn: "Valitse Expert-paketti",
            selectedBtn: "Valittu",
            officeCardTitle: "LVI-Suunnittelutoimisto",
            officeCardSub: "LVI- ja lämpösuunnittelijoille",
            officeFeatures: [
                "0 % provisio kontakteista",
                "0 liidien jälleenmyyntiä",
                "Näkyvyys DuctedExpert.com-sivustolla",
                "Oma omistettu yrityssivu",
                "10 SEO-optimoitua artikkelia / kk",
                "Laajennettu valtakunnallinen & kansainvälinen toiminta-alue",
                "Tekoälyavustaja: Sisällön täydellinen luonti",
                "Vakio-SEO",
                "Rajattomat liidit & yhteydenotot",
                "Pääsy LVI- & lämpösuunnittelun erikoiskategoriaan"
            ],
            hvacCardTitle: "LVI- & Ilmastointiyritys",
            hvacCardSub: "Ilmastointi- ja lämpöpumppuasentajille",
            hvacFeatures: [
                "0 % provisio kontakteista",
                "0 liidien jälleenmyyntiä",
                "Reaaliaikainen SEO-auditointi & kilpailija-analyysi",
                "Todellinen ja mitattava SEO-etusija",
                "Premium-näkyvyys (Sivusto + Kartta)",
                "Näkyvä Varmennettu Asiantuntija -merkki (Luottamus)",
                "10 SEO-optimoitua artikkelia / kk",
                "Tekoälyavustaja: Sisällön täydellinen luonti",
                "Laadukkaat asennuskeskeiset liidit",
                "Asiakas valitsee itse suoraan",
                "Kaikki ominaisuudet sisältyvät"
            ],
            step1Title: "Yhteyshenkilön tiedot",
            step1Badge: "Vaihe 1 / 2",
            step2Badge: "Vaihe 2 / 2",
            fast2StepBadge: "Nopea 2-vaiheinen rekisteröityminen",
            fast2StepText: "Viimeistele rekisteröitymisesi alle 2 minuutissa: asiantuntijaneuvojamme soittaa sinulle sen jälkeen laatiakseen yritysprofiilisi esittelyn ja täydentääkseen ammatilliset tietosi.",
            advisorBoxBold: "Henkilökohtainen käyttöönotto sisältyy:",
            advisorBoxText: "heti kun rekisteröitymisesi on valmis, neuvojamme ottaa sinuun yhteyttä yritysesittelysi laatimiseksi ja teknisten erikoisalojesi määrittämiseksi.",
            advisorCallIncluded: "Oman neuvojan puhelu profiilin kirjoittamista ja tietoja varten",
            noCardImmediateNote: "Ei luottokorttia • Välitön aktivointi",
            paymentCanceledTitle: "⚠️ Maksuasi ei viimeistelty",
            paymentCanceledText: "Mitään veloitusta ei tehty eikä keskeneräistä tiliä luotu. Voit jatkaa rekisteröitymistäsi alla tai ottaa yhteyttä tiimiimme osoitteessa contact@ductedexpert.com.",
            autoConnectedBadge: "Olet automaattisesti kirjautunut tilillesi",
            confirmationEmailSentTitle: "📩 Vahvistussähköposti lähetetty:",
            confirmationEmailSentText: "DuctedExpert.com on juuri lähettänyt vahvistusviestin sähköpostiisi.",
            nextStepBold: "Suositeltu seuraava vaihe:",
            nextStepText: "siirry nyt Ammattilaisportaaliisi viimeistelemään yritysprofiilisi (lisää logo, työnäytteet, toiminta-alue ja julkaise ensimmäiset SEO-artikkelisi).",
            goToProSpaceBtn: "Viimeistele profiilini Ammattilaisportaalissa ➜",
            verifyingPaymentTitle: "Tiliäsi aktivoidaan...",
            verifyingPaymentText: "Vahvistetaan Stripe-maksuasi, luodaan asiantuntijaprofiiliasi ja kirjataan sinut automaattisesti sisään.",
            paymentPendingTitle: "Maksun vahvistus odottaa",
            paymentPendingHelp: "Tiimillemme on ilmoitettu automaattisesti. Tarvittaessa ota yhteyttä: contact@ductedexpert.com.",
            backToSignupBtn: "Takaisin rekisteröitymiseen",
            paymentSuccessTitle: "Rekisteröityminen & maksu vahvistettu!",
            paymentSuccessSubtitle: "Kiitos! Tilauksesi on aktivoitu ja DuctedExpert.com-asiantuntijatilisi on nyt käyttövalmis.",
            repNameLabel: "Yhteyshenkilön koko nimi",
            emailLabel: "Työsähköposti",
            phoneLabel: "Puhelinnumero",
            passwordLabel: "Salasana",
            confirmPasswordLabel: "Vahvista salasana",
            step2Title: "Yrityksesi",
            countryLabel: "Maa",
            companyIdLabel: "Y-tunnus / Yritystunnus (Valinnainen)",
            companyIdPlaceholder: "Esim. Y-tunnus tai rekisterinumero",
            companyNameLabel: "Yrityksen nimi",
            taxNumberLabel: "ALV-numero (Valinnainen)",
            addressLabel: "Katuosoite",
            postalCodePlaceholder: "Postinumero",
            cityPlaceholder: "Kaupunki",
            descriptionLabel: "Yrityksen kuvaus",
            descriptionPlaceholder: "Kerro yrityksesi palveluista, erikoisosaamisesta ja toiminta-alueesta...",
            step3Title: "Tekninen osaaminen & Hakusuodattimet",
            buildingsHeading: "Rakennustyypit",
            technologiesHeading: "Asennettavat teknologiat",
            interventionsHeading: "Palvelut",
            brandsHeading: "Edustetut merkit",
            certificationsHeading: "Sertifikaatit ja pätevyydet",
            summaryTitle: "Yhteenveto",
            selectedPlanLabel: "Valittu paketti",
            subtotalExclTax: "Välisumma (ALV 0%)",
            vatLabel: "ALV (20%)",
            totalInclTax: "Yhteensä (sis. ALV)",
            noHiddenRenewal: "Ei piilotettua automaattista uusintaa",
            instantVisibility: "Välitön näkyvyys vahvistuksen jälkeen",
            techSupportIncluded: "Tekninen tuki sisältyy",
            promoCodeLabel: "Kumppani- / Alennuskoodi (Valinnainen)",
            submitFreeBtn: "Aktivoi ilmainen pakettini (Ilman korttia)",
            submitPayBtn: "Maksa ja vahvista",
            secureStripeNote: "Turvallinen Stripe-maksu",
            termsAcceptNote: "Vahvistamalla hyväksyt käyttöehdot ja tietosuojaselosteen.",
            requiredFieldsAlert: "Täytä kaikki pakolliset kentät (*).",
            passwordMismatchAlert: "Salasanat eivät täsmää.",
            successTitle: "Suunnittelutoimiston rekisteröityminen vahvistettu!",
            successText: "Tervetuloa! Suunnittelutoimistosi rekisteröityminen DuctedExpert.com-palveluun on tallennettu. Neuvojamme ottaa sinuun pian yhteyttä.",
            backHomeBtn: "Takaisin etusivulle"
        },
        footer: {
            legalNotice: "Oikeudelliset tiedot",
            privacyPolicy: "Tietosuojaseloste",
            cookiesPolicy: "Evästekäytäntö",
            termsOfUse: "Käyttöehdot",
            termsOfSale: "Myyntiehdot ammattilaisille",
            findInstaller: "Etsi LVI-asentaja",
            whyDuctedExpert: "Miksi DuctedExpert.com",
            contact: "Yhteystiedot",
            proSpace: "Ammattilaisille",
            rightsReserved: "Kaikki oikeudet pidätetään."
        }
    },
    es: {
        siteName: "DuctedExpert.com",
        nav: {
            experts: "Nuestros Expertos",
            climatisation: "Climatización y Aerotermia",
            bureauEtude: "Ingeniería Térmica",
            verifiedExpert: "Experto Verificado",
            whyUs: "Por qué DuctedExpert",
            careers: "Empleo",
            contact: "Contacto",
            proSpace: "Área Pro",
            myAccount: "Mi Cuenta",
            dashboard: "Ir a mi Dashboard",
            publicProfile: "Ver Perfil Público",
            logout: "Cerrar sesión",
            loginTitle: "Acceso Profesionales",
            email: "Email",
            password: "Contraseña",
            rememberMe: "Recordarme",
            signIn: "Iniciar sesión",
            signingIn: "Conectando...",
            forgotPassword: "¿Olvidaste tu contraseña?",
            noAccount: "¿Aún no tienes cuenta?",
            createAccount: "Crear una cuenta",
        },
        home: {
            metaTitle: "Aire Acondicionado por Conductos y Climatización Invisible — Ingeniería HVAC | DuctedExpert",
            metaDesc: "Conecte directamente con instaladores habilitados e ingenierías HVAC para aire acondicionado por conductos, climatización invisible zonificada y sistemas VRF/VRV. 0 % comisión.",
            filterLabel: "Filtros:",
            showFilters: "Mostrar",
            hideFilters: "Ocultar",
            expertTypeFilter: "Tipo de Experto",
            hvacCompany: "Empresa Instaladora Habilitada de Conductos / HVAC",
            engineeringOffice: "Ingeniería HVAC y Cálculo de Cargas Térmicas",
            technologiesFilter: "Tecnologías",
            buildingTypeFilter: "Tipo de Edificio",
            countryFilter: "País",
            cityPlaceholder: "Ciudad, provincia, código postal...",
            searchBtn: "Buscar",
            nearbyExperts: "Instaladores Habilitados de Conductos e Ingenierías HVAC",
            loadingExperts: "Cargando especialistas...",
            viewProfile: "Ver ficha",
            freeQuote: "Presupuesto Directo",
            selectedPros: "Especialistas seleccionados",
            freeNoCommitment: "0 % Comisión • Contacto Directo",
            requestQuote: "Solicitar presupuesto",
            maxSelectionAlert: "Puede seleccionar hasta un máximo de 5 profesionales.",
            geoBadge: "Directorio Internacional • Climatización por Conductos e Ingeniería VRF",
            geoTitle: "Ingeniería de Aire Acondicionado por Conductos y Climatización Invisible Zonificada",
            geoText: "DuctedExpert conecta a propietarios, arquitectos y promotores directamente con empresas instaladoras habilitadas e ingenierías HVAC especializadas en redes de conductos en falso techo, sistemas multizona VRF/VRV y cálculo de presión estática.",
            geoCheck1: "Instaladores Habilitados RITE / Gases Fluorados",
            geoCheck2: "0 % Comisión • Sin Reventa de Datos",
            geoCheck3: "Cálculo de Cargas y Presión Estática",
            seoMainTitle: "Aire Acondicionado por Conductos, Climatización Invisible Zonificada e Ingeniería HVAC",
            seoBlock1Title: "Expertos en aire acondicionado por conductos y zonificación",
            seoBlock1Text: "DuctedExpert.com conecta con profesionales especializados en climatización invisible en falso techo, rejillas motorizadas (Airzone, Koolnova) y confort silencioso.",
            seoBlock2Title: "Especialistas en aerotermia y bombas de calor",
            seoBlock2Text: "Encuentre instaladores cualificados en bombas de calor aire-aire y aire-agua, sistemas VRV/VRF, enfriadoras y unidades de tratamiento de aire (UTA).",
            seoBlock3Title: "Oficinas técnicas e ingenierías térmicas HVAC",
            seoBlock3Text: "Contacte con ingenierías térmicas para dimensionamiento de conductos, cálculo de cargas térmicas, planos CAD/BIM y auditorías energéticas.",
            seoBlock4Title: "Contacto directo sin intermediarios",
            seoBlock4Text: "Seleccione hasta 5 profesionales y solicite presupuestos gratuitos directamente.",
            faqTitle: "Preguntas Frecuentes: Aire Acondicionado por Conductos y Aerotermia",
            faq: [
                {
                    question: "¿Qué es el aire acondicionado por conductos y cuáles son sus ventajas?",
                    answer: "Es un sistema de climatización invisible oculto en el falso techo que distribuye el aire frío o caliente mediante rejillas discretas, ofreciendo máximo confort acústico y estético."
                },
                {
                    question: "¿Cómo encontrar un instalador o ingeniería térmica en DuctedExpert.com?",
                    answer: "Utilice nuestro mapa interactivo y filtros por tecnología (conductos, aerotermia, VRV/VRF), tipo de inmueble y ciudad."
                },
                {
                    question: "¿Cuál es el precio medio de una instalación por conductos?",
                    answer: "Suele oscilar entre 80 € y 150 € por m² según la zonificación, potencia y marca (Daikin, Mitsubishi, Toshiba, Panasonic, LG)."
                },
                {
                    question: "¿Es gratuito solicitar presupuesto en DuctedExpert.com?",
                    answer: "Sí, el contacto y la solicitud de presupuesto son 100 % gratuitos y sin comisiones."
                }
            ]
        },
        climatisationPage: {
            metaTitle: "Instalador de Aire Acondicionado por Conductos y Aerotermia | DuctedExpert.com",
            metaDesc: "Encuentre un instalador especializado en aire acondicionado por conductos, bomba de calor reversible y sistemas VRV/VRF. Compare presupuestos gratis.",
            heroTitle1: "ENCUENTRE SU INSTALADOR DE",
            heroTitle2: "AIRE ACONDICIONADO POR CONDUCTOS Y AEROTERMIA",
            heroSubtitleHighlight: "La plataforma internacional de referencia",
            heroSubtitleRest: "que selecciona a los mejores instaladores y expertos en climatización.",
            findExpertBtn: "Encontrar un experto",
            becomeMemberBtn: "Unirse como Experto a DuctedExpert.com",
            freeQuotesNote: "Presupuestos gratuitos y sin compromiso",
            sectionWhyTitle: "¿Por qué elegir aire acondicionado por conductos y bomba de calor?",
            sectionWhyText: "La climatización por conductos ofrece confort térmico todo el año con integración totalmente invisible en techo y control inteligente por estancia.",
            benefits: [
                { title: "Estética Invisible", desc: "Solo se ven discretas rejillas o difusores lineales integrados en la arquitectura." },
                { title: "Máximo Silencio", desc: "La unidad interior se instala fuera de las zonas de descanso para un silencio absoluto." },
                { title: "Zonificación Inteligente", desc: "Termostatos independientes en cada habitación para ahorrar hasta un 30 % de energía." }
            ]
        },
        bureauPage: {
            metaTitle: "Ingeniería Térmica y Oficina Técnica HVAC | DuctedExpert.com",
            metaDesc: "Encuentre una ingeniería térmica y oficina técnica HVAC para proyectos de climatización por conductos, cálculo de cargas térmicas y auditorías energéticas.",
            heroTitle1: "INGENIERÍA TÉRMICA",
            heroTitle2: "Y OFICINA TÉCNICA HVAC",
            heroLead: "Optimizar el confort, reducir el consumo energético y garantizar instalaciones fiables en obra nueva y rehabilitación.",
            heroDesc: "Estudios térmicos, dimensionamiento de climatización, ventilación, redes de conductos y planos CAD/BIM a medida.",
            findOfficeBtn: "Encontrar una ingeniería térmica",
            joinOfficeBtn: "Registrarse como Ingeniería Térmica",
            roleTitle: "¿Para qué sirve una ingeniería térmica y de fluidos?",
            roleText: "La oficina técnica analiza su edificio, dimensiona con precisión los equipos de calefacción, climatización y ventilación, y verifica el cumplimiento normativo y energético.",
            roleQuote: "\"El objetivo: máximo confort con el mínimo consumo energético e instalaciones duraderas.\"",
            studiesTitle: "¿Qué estudios técnicos realizamos?",
            studiesList: [
                "Cálculo de cargas térmicas de calefacción y refrigeración",
                "Dimensionamiento de redes de conductos y difusión de aire",
                "Diseño de sistemas de aerotermia y VRV/VRF",
                "Planos de ejecución CAD y modelado BIM",
                "Auditorías energéticas y simulaciones dinámicas",
                "Dirección de obra e ingeniería de detalle"
            ]
        },
        signup: {
            metaTitle: "Registro Profesional - Únase a DuctedExpert.com | Red HVAC",
            metaDesc: "Regístrese como empresa instaladora de climatización o ingeniería térmica en DuctedExpert.com. Reciba clientes directos con 0 % de comisión.",
            visionTitle: "NUESTRA VISIÓN",
            visionP1: "El mercado de la climatización ha cambiado. Frente a la publicidad costosa y las plataformas que revenden el mismo contacto a múltiples competidores, los profesionales necesitan una red transparente.",
            visionP2: "DuctedExpert.com conecta directamente a los clientes con instaladores de climatización e ingenierías térmicas sin comisiones.",
            visionBoxTitle: "DuctedExpert.com nace para:",
            visionBullets: [
                "Valorar a los verdaderos profesionales de la climatización,",
                "Aportar solicitudes de presupuesto directas y cualificadas,",
                "Garantizar un 0 % de comisión sobre sus ventas,",
                "Impulsar su visibilidad SEO local e internacional."
            ],
            promoBanner: "⚡ OFERTA PRIVILEGIO EXPERTO HVAC: 1.200 € + IVA / AÑO EN LUGAR DE 1.550 € • -350 € DE DESCUENTO",
            chooseTitle1: "Elija el plan que",
            chooseTitleHighlight: "impulsará",
            chooseTitle2: "su actividad",
            chooseSubtitle: "Destaque en su zona con nuestra ficha profesional optimizada, mapa interactivo y herramientas SEO integradas.",
            zeroCommissionBadge: "Plataforma verificada y segura • 0 % de comisión sobre sus contactos",
            recommendedBadge: "Recomendado",
            freeLabel: "Gratis",
            first100Badge: "Para las 100 primeras",
            yearly: "Anual",
            monthly: "Mensual",
            perYearExclTax: " / año (sin IVA)",
            perMonthExclTax: " / mes (sin IVA)",
            privilegeRate: "Tarifa Privilegio",
            partnerOfferBadge: "OFERTA PRIVILEGIO PARTNER",
            partnerOfferSubtitle: "Tarifa anual preferente garantizada",
            partnerOfferTextBefore: "Disfrute de ",
            partnerOfferDiscountBold: "-350 € de descuento inmediato",
            partnerOfferTextMiddle: " sobre la tarifa base de ",
            partnerOfferBaseRateBold: "1.550 € sin IVA / año",
            commitmentTitleYearly: "Suscripción anual renovable.",
            commitmentTitleMonthly: "Compromiso de 12 meses renovable.",
            commitmentCancelYearly: "Cancelación posible 1 mes antes de la fecha de aniversario.",
            commitmentCancelMonthly: "Cancelación posible 1 mes antes del fin del contrato.",
            selectOfferBtn: "Elegir esta oferta",
            selectExpertOfferBtn: "Elegir la oferta Experto",
            selectedBtn: "Seleccionado",
            officeCardTitle: "Ingeniería Térmica",
            officeCardSub: "Para oficinas técnicas e ingenierías HVAC",
            officeFeatures: [
                "0 % comisión por contacto",
                "0 reventa de contactos",
                "Visibilidad en DuctedExpert.com",
                "Página dedicada",
                "Creación de 10 artículos / mes (Optimizado SEO)",
                "Zona de intervención ampliada a nivel nacional e internacional",
                "Asistente IA: Generación integral de contenido",
                "SEO estándar",
                "Leads y contactos ilimitados",
                "Acceso a categoría dedicada de Ingeniería Térmica HVAC"
            ],
            hvacCardTitle: "Empresa Instaladora HVAC",
            hvacCardSub: "Para instaladores de climatización y aerotermia",
            hvacFeatures: [
                "0 % comisión por contacto",
                "0 reventa de contactos",
                "Herramienta de Auditoría SEO y Análisis de Competencia en vivo",
                "Prioridad SEO real y medible",
                "Posicionamiento Premium (Sitio + Mapa)",
                "Distintivo Experto visible (Confianza)",
                "Creación de 10 artículos / mes (Optimizado SEO)",
                "Asistente IA: Generación integral de contenido",
                "Leads cualificados orientados a instalación",
                "El cliente elige por sí mismo",
                "Todas las funcionalidades incluidas"
            ],
            step1Title: "Sus Datos",
            step1Badge: "Paso 1 / 2",
            step2Badge: "Paso 2 / 2",
            fast2StepBadge: "Inscripción rápida en 2 pasos",
            fast2StepText: "Finalice su inscripción en menos de 2 minutos: uno de nuestros asesores le llamará después para encargarse de la redacción completa de su ficha y completar toda su información profesional.",
            advisorBoxBold: "Acompañamiento dedicado incluido:",
            advisorBoxText: "en cuanto finalice su inscripción, uno de nuestros asesores le llamará para redactar su presentación completa y configurar todas sus especialidades técnicas.",
            advisorCallIncluded: "Llamada de un asesor dedicado para la redacción y sus datos",
            noCardImmediateNote: "Sin tarjeta bancaria • Activación inmediata",
            paymentCanceledTitle: "⚠️ Su pago no se ha finalizado",
            paymentCanceledText: "No se ha realizado ningún cargo ni se ha creado ninguna cuenta incompleta. Puede retomar su inscripción libremente a continuación o contactarnos en contact@ductedexpert.com.",
            autoConnectedBadge: "Ha iniciado sesión automáticamente en su cuenta",
            confirmationEmailSentTitle: "📩 Correo de confirmación enviado:",
            confirmationEmailSentText: "DuctedExpert.com acaba de enviarle un correo electrónico de confirmación.",
            nextStepBold: "Próximo paso importante:",
            nextStepText: "acceda ahora mismo a su Área Pro para finalizar su ficha de empresa (añadir su logotipo, fotos de proyectos, radio de intervención y publicar sus primeros artículos SEO).",
            goToProSpaceBtn: "Finalizar mi ficha en mi Área Pro ➜",
            verifyingPaymentTitle: "Activando su cuenta...",
            verifyingPaymentText: "Validando su pago en Stripe, creando su ficha de experto y conectándole automáticamente a su Área Pro.",
            paymentPendingTitle: "Verificación del pago pendiente",
            paymentPendingHelp: "Nuestro equipo ha sido notificado automáticamente. Si lo necesita, escríbanos a contact@ductedexpert.com.",
            backToSignupBtn: "Volver a la inscripción",
            paymentSuccessTitle: "¡Inscripción y Pago Confirmados!",
            paymentSuccessSubtitle: "¡Gracias! Su suscripción está activada y su cuenta de experto en DuctedExpert.com ya está operativa.",
            repNameLabel: "Nombre y Apellidos del representante",
            emailLabel: "Email profesional",
            phoneLabel: "Teléfono",
            passwordLabel: "Contraseña",
            confirmPasswordLabel: "Confirmar contraseña",
            step2Title: "Su Empresa",
            countryLabel: "País",
            companyIdLabel: "CIF / NIF / ID de Empresa (Opcional)",
            companyIdPlaceholder: "Ej: B12345678",
            companyNameLabel: "Nombre de la empresa",
            taxNumberLabel: "Número de IVA intracomunitario (Opcional)",
            addressLabel: "Dirección",
            postalCodePlaceholder: "Código Postal",
            cityPlaceholder: "Ciudad",
            descriptionLabel: "Descripción de la actividad",
            descriptionPlaceholder: "Presente su empresa, especialidades en climatización y zona de cobertura...",
            step3Title: "Especialidades Técnicas y Filtros",
            buildingsHeading: "Tipos de edificios",
            technologiesHeading: "Tecnologías instaladas",
            interventionsHeading: "Servicios e intervenciones",
            brandsHeading: "Marcas instaladas",
            certificationsHeading: "Certificaciones",
            summaryTitle: "Resumen",
            selectedPlanLabel: "Plan seleccionado",
            subtotalExclTax: "Subtotal (sin IVA)",
            vatLabel: "IVA (20%)",
            totalInclTax: "Total (IVA incl.)",
            noHiddenRenewal: "Sin renovación tácita oculta",
            instantVisibility: "Visibilidad inmediata tras validación",
            techSupportIncluded: "Soporte técnico incluido",
            promoCodeLabel: "Código Promocional / Partner (Opcional)",
            submitFreeBtn: "Validar mi suscripción gratuita (Sin tarjeta)",
            submitPayBtn: "Pagar y Validar",
            secureStripeNote: "Pago seguro mediante Stripe",
            termsAcceptNote: "Al validar, acepta nuestras Condiciones Generales y Política de Privacidad.",
            requiredFieldsAlert: "Por favor, complete todos los campos obligatorios (*).",
            passwordMismatchAlert: "Las contraseñas no coinciden.",
            successTitle: "¡Inscripción de Ingeniería confirmada!",
            successText: "¡Bienvenido! Su inscripción en DuctedExpert.com ha sido registrada. Uno de nuestros asesores de DuctedExpert.com le llamará muy pronto para acompañarle.",
            backHomeBtn: "Volver al inicio"
        },
        footer: {
            legalNotice: "Aviso Legal",
            privacyPolicy: "Política de Privacidad",
            cookiesPolicy: "Política de Cookies",
            termsOfUse: "Condiciones de Uso",
            termsOfSale: "Condiciones de Venta Pro",
            findInstaller: "Buscar Instalador",
            whyDuctedExpert: "Por qué DuctedExpert.com",
            contact: "Contacto",
            proSpace: "Área Pro",
            rightsReserved: "Todos los derechos reservados."
        }
    },
    it: {
        siteName: "DuctedExpert.com",
        nav: {
            experts: "I Nostri Esperti",
            climatisation: "Climatizzazione & Pompe di Calore",
            bureauEtude: "Studio Termotecnico",
            verifiedExpert: "Esperto Verificato",
            whyUs: "Perché DuctedExpert",
            careers: "Carriere",
            contact: "Contatti",
            proSpace: "Area Pro",
            myAccount: "Il Mio Account",
            dashboard: "Vai alla Dashboard",
            publicProfile: "Profilo Pubblico",
            logout: "Disconnetti",
            loginTitle: "Accesso Professionisti",
            email: "Email",
            password: "Password",
            rememberMe: "Ricordami",
            signIn: "Accedi",
            signingIn: "Accesso in corso...",
            forgotPassword: "Password dimenticata?",
            noAccount: "Non hai ancora un account?",
            createAccount: "Crea un account",
        },
        home: {
            metaTitle: "Climatizzazione Canalizzata Invisibile & Sistemi VRF — Progettazione HVAC | DuctedExpert",
            metaDesc: "Contatto diretto con installatori qualificati F-Gas e studi di progettazione termotecnica per climatizzazione canalizzata invisibile e sistemi HVAC multi-zona VRF. 0 % commissioni.",
            filterLabel: "Filtri:",
            showFilters: "Mostra",
            hideFilters: "Nascondi",
            expertTypeFilter: "Tipo di Esperto",
            hvacCompany: "Impresa Qualificata Climatizzazione Canalizzata / VRF",
            engineeringOffice: "Studio di Progettazione Termotecnica HVAC",
            technologiesFilter: "Tecnologie",
            buildingTypeFilter: "Tipo di Edificio",
            countryFilter: "Paese",
            cityPlaceholder: "Città, provincia, CAP...",
            searchBtn: "Cerca",
            nearbyExperts: "Installatori Qualificati Impianti Canalizzati & Studi Termotecnici",
            loadingExperts: "Caricamento specialisti...",
            viewProfile: "Vedi scheda",
            freeQuote: "Preventivo Diretto",
            selectedPros: "Specialisti selezionati",
            freeNoCommitment: "0 % Commissioni • Contatto Diretto",
            requestQuote: "Richiedi preventivo",
            maxSelectionAlert: "Puoi selezionare fino a un massimo di 5 professionisti.",
            geoBadge: "Directory Internazionale • Climatizzazione Canalizzata e Sistemi VRF",
            geoTitle: "Progettazione e Installazione di Climatizzazione Canalizzata Invisibile e Multi-Zona VRF",
            geoText: "DuctedExpert mette in contatto committenti, architetti e aziende direttamente con installatori abilitati F-Gas e studi termotecnici specializzati in impianti canalizzati a scomparsa, sistemi VRF/VRV e bilanciamento aeraulico.",
            geoCheck1: "Installatori Certificati F-Gas & DM 37/08",
            geoCheck2: "0 % Commissioni • Zero Rivendita Dati",
            geoCheck3: "Calcolo Carichi Termici e Prevalenza Statica",
            seoMainTitle: "Climatizzazione Canalizzata Invisibile, Sistemi HVAC Multi-Zona VRF e Progettazione Termotecnica",
            seoBlock1Title: "Esperti in climatizzazione canalizzata e sistemi invisibili",
            seoBlock1Text: "DuctedExpert.com ti mette in contatto con specialisti in impianti canalizzati a controsoffitto, zonizzazione intelligente (Airzone, Koolnova) e comfort acustico.",
            seoBlock2Title: "Specialisti in pompe di calore ed efficienza energetica",
            seoBlock2Text: "Trova installatori qualificati per pompe di calore aria-aria e aria-acqua, impianti VRV/VRF, chiller e unità di trattamento aria (UTA).",
            seoBlock3Title: "Studi termotecnici e progettazione impianti HVAC",
            seoBlock3Text: "Affidati a studi termotecnici per il calcolo dei carichi termici, il dimensionamento delle canalizzazioni, progetti CAD/BIM e diagnosi energetiche.",
            seoBlock4Title: "Contatto diretto senza costi di intermediazione",
            seoBlock4Text: "Seleziona fino a 5 professionisti e richiedi preventivi gratuiti direttamente.",
            faqTitle: "Domande Frequenti (FAQ): Climatizzazione Canalizzata e Pompe di Calore",
            faq: [
                {
                    question: "Cos'è la climatizzazione canalizzata e quali vantaggi offre?",
                    answer: "La climatizzazione canalizzata è un impianto invisibile installato nel controsoffitto che distribuisce aria fresca o calda tramite bocchette discrete, garantendo silenziosità e design pulito."
                },
                {
                    question: "Come trovare un installatore o uno studio termotecnico su DuctedExpert.com?",
                    answer: "Usa la mappa interattiva e i filtri di ricerca per tecnologia (canalizzato, pompa di calore, VRV/VRF), tipologia di edificio e città."
                },
                {
                    question: "Quanto costa un impianto di climatizzazione canalizzata?",
                    answer: "Il costo medio varia tra 80 € e 150 € al m² in base alla regolazione a zone, alla potenza e al marchio (Daikin, Mitsubishi, Toshiba, Panasonic)."
                },
                {
                    question: "La richiesta di preventivo su DuctedExpert.com è gratuita?",
                    answer: "Sì, contattare i professionisti e richiedere preventivi è gratuito al 100% e senza alcuna commissione."
                }
            ]
        },
        climatisationPage: {
            metaTitle: "Installatore Climatizzazione Canalizzata e Pompe di Calore | DuctedExpert.com",
            metaDesc: "Trova un installatore qualificato per climatizzazione canalizzata a scomparsa, pompe di calore reversibili e impianti VRV/VRF. Preventivi gratuiti.",
            heroTitle1: "TROVA IL TUO INSTALLATORE DI",
            heroTitle2: "CLIMATIZZAZIONE CANALIZZATA E POMPE DI CALORE",
            heroSubtitleHighlight: "La piattaforma internazionale di riferimento",
            heroSubtitleRest: "che seleziona i migliori installatori ed esperti HVAC per i tuoi preventivi.",
            findExpertBtn: "Trova un esperto",
            becomeMemberBtn: "Diventa Membro Esperto DuctedExpert.com",
            freeQuotesNote: "Preventivi gratuiti e senza impegno",
            sectionWhyTitle: "Perché scegliere la climatizzazione canalizzata e la pompa di calore?",
            sectionWhyText: "Gli impianti canalizzati uniscono comfort termico tutto l'anno (riscaldamento e raffrescamento) con un'integrazione architettonica invisibile.",
            benefits: [
                { title: "Design Invisibile", desc: "Solo eleganti diffusori lineari o griglie discrete sono visibili a soffitto o parete." },
                { title: "Massima Silenziosità", desc: "L'unità interna è collocata fuori dagli ambienti principali per un comfort acustico superiore." },
                { title: "Controllo Multi-Zona", desc: "Termostati smart in ogni stanza per regolare la temperatura ideale e ridurre i consumi." }
            ]
        },
        bureauPage: {
            metaTitle: "Studio Termotecnico e Progettazione HVAC | DuctedExpert.com",
            metaDesc: "Trova uno studio termotecnico per progetti di climatizzazione canalizzata, dimensionamento impianti HVAC, progettazione CAD/BIM e diagnosi energetiche.",
            heroTitle1: "STUDIO TERMOTECNICO",
            heroTitle2: "E PROGETTAZIONE HVAC",
            heroLead: "Ottimizzare il comfort, ridurre i consumi e progettare impianti sicuri per nuove costruzioni e riqualificazioni energetiche.",
            heroDesc: "Calcoli termotecnici, dimensionamento impianti di climatizzazione, riscaldamento, ventilazione e progettazione esecutiva CAD/BIM su misura.",
            findOfficeBtn: "Trova uno studio termotecnico",
            joinOfficeBtn: "Registrati come Studio Termotecnico",
            roleTitle: "A cosa serve uno studio termotecnico HVAC?",
            roleText: "Lo studio termotecnico analizza l'involucro edilizio, dimensiona correttamente gli impianti di climatizzazione, riscaldamento e ventilazione e verifica la conformità alle normative energetiche.",
            roleQuote: "\"L'obiettivo: massimo comfort abitativo con il minimo consumo energetico e impianti affidabili nel tempo.\"",
            studiesTitle: "Quali progettazioni realizzano i nostri studi termotecnici?",
            studiesList: [
                "Calcolo dei carichi termici estivi e invernali",
                "Dimensionamento reti aerauliche e climatizzazione canalizzata",
                "Progettazione impianti a pompa di calore e VRV/VRF",
                "Elaborati grafici esecutivi CAD e modellazione BIM",
                "Diagnosi energetiche e simulazioni dinamiche",
                "Direzione lavori e collaudo impianti"
            ]
        },
        signup: {
            metaTitle: "Registrazione Professionisti - Unisciti a DuctedExpert.com | Rete HVAC",
            metaDesc: "Registra la tua azienda di climatizzazione o il tuo studio termotecnico su DuctedExpert.com. Ricevi contatti diretti con 0% di commissione.",
            visionTitle: "LA NOSTRA VISIONE",
            visionP1: "Il settore termoidraulico e HVAC si è evoluto. Tra pubblicità costose e portali che rivendono lo stesso contatto a decine di concorrenti, i veri professionisti meritano una piattaforma trasparente.",
            visionP2: "DuctedExpert.com mette in contatto diretto i clienti con installatori specializzati e studi termotecnici senza intermediari.",
            visionBoxTitle: "DuctedExpert.com nasce per:",
            visionBullets: [
                "Valorizzare gli installatori e progettisti HVAC qualificati,",
                "Portare richieste di preventivo dirette e mirate,",
                "Garantire 0% di commissioni sui tuoi lavori,",
                "Offrire strumenti SEO e IA per dominare la visibilità locale e internazionale."
            ],
            promoBanner: "⚡ OFFERTA PRIVILEGIO ESPERTO HVAC: 1.200 € + IVA / ANNO INVECE DI 1.550 € • -350 € DI SCONTO IMMEDIATO",
            chooseTitle1: "Scegli il piano che",
            chooseTitleHighlight: "farà crescere",
            chooseTitle2: "la tua attività",
            chooseSubtitle: "Aumenta la tua visibilità grazie alla scheda professionale ottimizzata, alla mappa interattiva e agli strumenti SEO integrati.",
            zeroCommissionBadge: "Piattaforma verificata e sicura • 0% di commissione sui contatti",
            recommendedBadge: "Consigliato",
            freeLabel: "Gratuito",
            first100Badge: "Per i primi 100 studi",
            yearly: "Annuale",
            monthly: "Mensile",
            perYearExclTax: " / anno + IVA",
            perMonthExclTax: " / mese + IVA",
            privilegeRate: "Tariffa Privilegio",
            partnerOfferBadge: "OFFERTA PRIVILEGIO PARTNER",
            partnerOfferSubtitle: "Tariffa annuale preferenziale garantita",
            partnerOfferTextBefore: "Approfitta di ",
            partnerOfferDiscountBold: "-350 € di sconto immediato",
            partnerOfferTextMiddle: " sulla tariffa base di ",
            partnerOfferBaseRateBold: "1.550 € + IVA / anno",
            commitmentTitleYearly: "Abbonamento annuale rinnovabile.",
            commitmentTitleMonthly: "Impegno 12 mesi rinnovabile.",
            commitmentCancelYearly: "Disdetta possibile 1 mese prima della data di anniversario.",
            commitmentCancelMonthly: "Disdetta possibile 1 mese prima della scadenza del contratto.",
            selectOfferBtn: "Scegli questa offerta",
            selectExpertOfferBtn: "Scegli l'offerta Esperto",
            selectedBtn: "Selezionato",
            officeCardTitle: "Studio Termotecnico",
            officeCardSub: "Per ingegneri e progettisti termotecnici",
            officeFeatures: [
                "0% commissione sui contatti",
                "0 rivendita di contatti",
                "Visibilità su DuctedExpert.com",
                "Pagina dedicata",
                "Creazione 10 articoli / mese (Ottimizzati SEO)",
                "Zona d'intervento estesa su scala nazionale e internazionale",
                "Assistente IA: Generazione integrale dei contenuti",
                "SEO standard",
                "Lead e contatti illimitati",
                "Accesso categoria dedicata Studi Termotecnici HVAC"
            ],
            hvacCardTitle: "Azienda Esperto HVAC",
            hvacCardSub: "Per installatori di climatizzazione e pompe di calore",
            hvacFeatures: [
                "0% commissione sui contatti",
                "0 rivendita di contatti",
                "Strumento di Audit SEO e Analisi Concorrenza in tempo reale",
                "Priorità SEO reale e misurabile",
                "Visibilità Premium (Sito + Mappa)",
                "Badge Esperto visibile (Fiducia)",
                "Creazione 10 articoli / mese (Ottimizzati SEO)",
                "Assistente IA: Generazione integrale dei contenuti",
                "Lead qualificati orientati all'installazione",
                "Il cliente sceglie autonomamente",
                "Tutte le funzionalità incluse"
            ],
            step1Title: "I Tuoi Dati",
            step1Badge: "Fase 1 / 2",
            step2Badge: "Fase 2 / 2",
            fast2StepBadge: "Registrazione rapida in 2 passaggi",
            fast2StepText: "Completa l'iscrizione in meno di 2 minuti: uno dei nostri consulenti ti chiamerà subito dopo per occuparsi della redazione completa della tua scheda e inserire tutte le tue informazioni professionali.",
            advisorBoxBold: "Affiancamento dedicato incluso:",
            advisorBoxText: "appena completata l'iscrizione, uno dei nostri consulenti ti chiamerà per la redazione completa della tua presentazione e l'impostazione delle tue specializzazioni tecniche.",
            advisorCallIncluded: "Chiamata di un consulente dedicato per redazione scheda e dati",
            noCardImmediateNote: "Nessuna carta richiesta • Attivazione immediata",
            paymentCanceledTitle: "⚠️ Il pagamento non è stato completato",
            paymentCanceledText: "Nessun importo è stato addebitato e nessun account incompleto è stato creato. Puoi riprendere liberamente la registrazione qui sotto o contattarci a contact@ductedexpert.com.",
            autoConnectedBadge: "Hai effettuato automaticamente l'accesso al tuo account",
            confirmationEmailSentTitle: "📩 Email di conferma inviata:",
            confirmationEmailSentText: "un messaggio di conferma ti è appena stato inviato da DuctedExpert.com.",
            nextStepBold: "Prossimo passo consigliato:",
            nextStepText: "accedi subito alla tua Area Pro per completare la tua scheda aziendale (aggiungere il logo, le foto dei lavori, il raggio d'azione e pubblicare i primi articoli SEO).",
            goToProSpaceBtn: "Completa la mia scheda nella mia Area Pro ➜",
            verifyingPaymentTitle: "Attivazione del tuo account in corso...",
            verifyingPaymentText: "Convalida del pagamento Stripe, creazione della scheda esperto e accesso automatico alla tua Area Pro.",
            paymentPendingTitle: "Verifica del pagamento in attesa",
            paymentPendingHelp: "Il nostro team è stato avvisato automaticamente. Se necessario, scrivici a contact@ductedexpert.com.",
            backToSignupBtn: "Torna alla registrazione",
            paymentSuccessTitle: "Registrazione e Pagamento Confermati!",
            paymentSuccessSubtitle: "Grazie! Il tuo abbonamento è attivo e il tuo account esperto su DuctedExpert.com è ora operativo.",
            repNameLabel: "Nome e Cognome del referente",
            emailLabel: "Email aziendale",
            phoneLabel: "Telefono",
            passwordLabel: "Password",
            confirmPasswordLabel: "Conferma password",
            step2Title: "La Tua Azienda",
            countryLabel: "Paese",
            companyIdLabel: "Partita IVA / Codice Fiscale / ID Azienda (Opzionale)",
            companyIdPlaceholder: "Es: IT12345678901",
            companyNameLabel: "Ragione Sociale / Nome Azienda",
            taxNumberLabel: "Numero Partita IVA UE (Opzionale)",
            addressLabel: "Indirizzo",
            postalCodePlaceholder: "CAP",
            cityPlaceholder: "Città",
            descriptionLabel: "Descrizione dell'attività",
            descriptionPlaceholder: "Descrivi la tua azienda, le specializzazioni in climatizzazione canalizzata e la zona operativa...",
            step3Title: "Competenze Tecniche e Filtri",
            buildingsHeading: "Tipologie di edifici",
            technologiesHeading: "Tecnologie installate",
            interventionsHeading: "Servizi e interventi",
            brandsHeading: "Marchi installati",
            certificationsHeading: "Certificazioni",
            summaryTitle: "Riepilogo",
            selectedPlanLabel: "Piano selezionato",
            subtotalExclTax: "Subtotale (IVA escl.)",
            vatLabel: "IVA (20%)",
            totalInclTax: "Totale (IVA incl.)",
            noHiddenRenewal: "Nessun rinnovo tacito nascosto",
            instantVisibility: "Visibilità immediata dopo la convalida",
            techSupportIncluded: "Supporto tecnico incluso",
            promoCodeLabel: "Codice Partner / Promo (Opzionale)",
            submitFreeBtn: "Conferma il mio piano gratuito (Senza carta)",
            submitPayBtn: "Paga e Conferma",
            secureStripeNote: "Pagamento sicuro tramite Stripe",
            termsAcceptNote: "Confermando accetti i Termini di Servizio e la Privacy Policy.",
            requiredFieldsAlert: "Compila tutti i campi obbligatori (*).",
            passwordMismatchAlert: "Le password non coincidono.",
            successTitle: "Registrazione Studio Termotecnico confermata!",
            successText: "Benvenuto! La tua iscrizione su DuctedExpert.com è stata registrata. Uno dei nostri consulenti DuctedExpert.com ti contatterà a breve per assisterti.",
            backHomeBtn: "Torna alla Home"
        },
        footer: {
            legalNotice: "Note Legali",
            privacyPolicy: "Privacy Policy",
            cookiesPolicy: "Cookie Policy",
            termsOfUse: "Termini d'Uso",
            termsOfSale: "Condizioni di Vendita Pro",
            findInstaller: "Trova Installatore",
            whyDuctedExpert: "Perché DuctedExpert.com",
            contact: "Contatti",
            proSpace: "Area Pro",
            rightsReserved: "Tutti i diritti riservati."
        }
    },
    ar: {
        siteName: "DuctedExpert.com",
        nav: {
            experts: "خبراؤنا المعتمدون",
            climatisation: "مقاول تكييف",
            bureauEtude: "مكتب دراسات هندسية",
            verifiedExpert: "خبير معتمد",
            whyUs: "لماذا DuctedExpert",
            careers: "الوظائف",
            contact: "اتصل بنا",
            proSpace: "مساحة المحترفين",
            myAccount: "حسابي",
            dashboard: "لوحة التحكم",
            publicProfile: "صفحتي العامة",
            logout: "تسجيل الخروج",
            loginTitle: "تسجيل الدخول للمحترفين",
            email: "البريد الإلكتروني",
            password: "كلمة المرور",
            rememberMe: "تذكرني",
            signIn: "تسجيل الدخول",
            signingIn: "جاري تسجيل الدخول...",
            forgotPassword: "نسيت كلمة المرور؟",
            noAccount: "ليس لديك حساب بعد؟",
            createAccount: "تسجيل شركة جديدة",
        },
        home: {
            metaTitle: "أنظمة التكييف المخفي (كونسيلد / دكت) وهندسة التكييف المركزي VRF — مقاولون معتمدون | DuctedExpert",
            metaDesc: "تواصل مباشرة مع مقاولي التكييف المعتمدين ومكاتب الاستشارات الهندسية لتصميم وتنفيذ أنظمة التكييف المخفي (كونسيلد / دكت) وأنظمة VRF متعددة المناطق بنسبة 0% عمولة.",
            filterLabel: "تصفية الخبراء",
            showFilters: "عرض الفلاتر",
            hideFilters: "إخفاء الفلاتر",
            expertTypeFilter: "التخصص الهندسي",
            hvacCompany: "مقاول تكييف مخفي ومركزي معتمد (HVAC / VRF)",
            engineeringOffice: "مكتب استشارات وهندسة تكييف مركزي (MEP)",
            technologiesFilter: "الأنظمة والتقنيات",
            buildingTypeFilter: "نوع المبنى أو المشروع",
            countryFilter: "الدولة",
            cityPlaceholder: "أدخل اسم المدينة (الرياض، دبي، الدوحة، لندن)...",
            searchBtn: "بحث",
            nearbyExperts: "مقاولو التكييف المخفي (كونسيلد / دكت) والمكاتب الهندسية المعتمدة",
            loadingExperts: "جاري تحميل قائمة المقاولين المعتمدين...",
            viewProfile: "عرض الملف المهني",
            freeQuote: "طلب عرض سعر مباشر",
            selectedPros: "الخبراء المختارون",
            freeNoCommitment: "0% عمولة • تواصل هندسي مباشر",
            requestQuote: "إرسال طلب عرض السعر",
            maxSelectionAlert: "يمكنك اختيار حتى 5 شركات كحد أقصى.",
            geoBadge: "الدليل الدولي لهندسة التكييف المخفي وأنظمة VRF",
            geoTitle: "منصة التعاقد المباشر لأنظمة التكييف المخفي (كونسيلد / دكت) والتكييف المركزي VRF",
            geoText: "تربط منصة DuctedExpert ملاك الفلل والمكاتب المعمارية ومديري المشاريع التجارية مباشرة بمقاولي التكييف المرخصين ومكاتب دراسات MEP لحساب الأحمال الحرارية وتصميم شبكات الدكت وأنظمة VRF.",
            geoCheck1: "حساب الأحمال الحرارية والضغط الاستاتيكي",
            geoCheck2: "شبكات دكت معزولة صوتياً وحرارياً وفق SMACNA",
            geoCheck3: "تواصل مباشر بنسبة 0% عمولة وبدون وسطاء",
            seoMainTitle: "أنظمة التكييف المخفي (كونسيلد / دكت)، هندسة التكييف المركزي VRF ومقاولو التكييف المعتمدون",
            seoBlock1Title: "1. تخصص دقيق في التكييف المركزي المخفي (الدكت)",
            seoBlock1Text: "التكييف المخفي يتطلب دقة هندسية عالية في تصنيع الدكت وتوزيع مخارج الهواء. نربطك مباشرة مع أفضل الخبراء المتخصصين في هذا المجال لضمان راحة وهدوء تام.",
            seoBlock2Title: "2. فحص وتدقيق التراخيص وسابقة الأعمال",
            seoBlock2Text: "كل مقاول أو مكتب استشاري مسجل في شبكتنا يخضع لتدقيق التراخيص المهنية وسابقة المشاريع المنجزة لضمان أعلى معايير الأمان والجودة.",
            seoBlock3Title: "3. دراسات أحمال حرارية وتوفير الطاقة",
            seoBlock3Text: "احصل على دراسات هندسية تضمن اختيار السعة المثالية للتكييف دون زيادة في استهلاك الكهرباء، مع تطبيق أحدث معايير كفاءة الطاقة للمباني الحديثة.",
            seoBlock4Title: "4. تواصل مباشر بدون أي عمولات خفية",
            seoBlock4Text: "لا توجد أي رسوم أو عمولات وسيطة. تواصل مباشرة مع المهندسين والمقاولين، وقارن بين عروض الأسعار بكل شفافية وحرية.",
            faqTitle: "الأسئلة الشائعة حول التكييف المركزي وشبكة الخبراء",
            faq: [
                {
                    question: "ما هي مزايا نظام التكييف المخفي (كونسيلد / دكت - Concealed Ducted HVAC)؟",
                    answer: "يتميز التكييف المخفي بجمالية فائقة حيث تُخفى الماكينات ومجاري الهواء داخل الأسقف المستعارة ولا يظهر سوى فتحات التوزيع (Grilles / Diffusers)، بالإضافة إلى التوزيع المتساوي لدرجة الحرارة والتشغيل الهادئ جداً."
                },
                {
                    question: "كيف أختار بين التكييف المركزي بنظام VRF ومكيفات الدكت المنفصلة؟",
                    answer: "نظام VRF / VRV مثالي للمباني الكبيرة والفلل المتعددة الغرف حيث يسمح بتوصيل عدة وحدات داخلية بوحدة خارجية واحدة مع توفير هائل في الطاقة وتحكم مستقل لكل غرفة، بينما التكييف المنفصل مناسب للمساحات المحدودة والميزانيات المتوسطة."
                },
                {
                    question: "هل الخدمة مجانية لأصحاب المشاريع والمنازل؟",
                    answer: "نعم! البحث وطلب عروض الأسعار والتواصل مع الشركات والمكاتب الهندسية مجاني 100% وبدون أي عمولات أو التزامات."
                },
                {
                    question: "كيف يمكنني تسجيل شركتي كخبير معتمد في DuctedExpert.com؟",
                    answer: "يمكنك الضغط على 'مساحة المحترفين' أو 'تسجيل شركة جديدة'، وملء بيانات مؤسستك والتراخيص الرسمية للبدء في استقبال طلبات المشاريع المباشرة."
                }
            ]
        },
        climatisationPage: {
            metaTitle: "مقاول تكييف مركزي مخفي ومضخات حرارية معتمد | DuctedExpert.com",
            metaDesc: "ابحث عن مقاول تكييف مركزي معتمد لتوريد وتركيب وصيانة أنظمة التكييف المخفي (الدكت) وأنظمة VRV/VRF في فيلتك أو مشروعك التجاري.",
            heroTitle1: "مقاول تكييف مركزي",
            heroTitle2: "ومضخات حرارية معتمد CVC",
            heroSubtitleHighlight: "نخبة مقاولي التكييف المركزي المخفي المعتمدين.",
            heroSubtitleRest: "تركيب متقن، صيانة دورية، وتحكم ذكي بالحرارة لكل غرفة بأعلى درجات الهدوء والراحة.",
            findExpertBtn: "البحث عن مقاول في منطقتي",
            becomeMemberBtn: "تسجيل شركتي كمقاول معتمد",
            freeQuotesNote: "طلب عروض أسعار مجاني 100% وبدون أي التزام",
            sectionWhyTitle: "لماذا تختار مقاول تكييف معتمد من شبكتنا؟",
            sectionWhyText: "تركيب التكييف المخفي يتطلب خبرة خاصة في عزل الدكت، ضبط ضغط الهواء، والتشغيل الهادئ. خبراؤنا المعتمدون يضمنون لك أداءً مثالياً وضماناً شاملاً.",
            benefits: [
                {
                    title: "توزيع هواء متوازن وعزل صوتي فائق",
                    desc: "تصميم وتنفيذ شبكات مجاري هواء معزولة صوتياً وحرارياً لضمان أعلى مستويات الهدوء والراحة في كل غرفة."
                },
                {
                    title: "أنظمة تدفق متغير VRV / VRF موفرة للطاقة",
                    desc: "أحدث تقنيات الإنفرتر الذكية التي تخفض استهلاك الكهرباء بنسبة تصل إلى 40% مقارنة بالأنظمة التقليدية."
                },
                {
                    title: "ضمانات رسمية وخدمة ما بعد البيع",
                    desc: "عقود صيانة دورية وضمانات معتمدة من كبرى الشركات العالمية المصنعة لأجهزة التكييف."
                }
            ]
        },
        bureauPage: {
            metaTitle: "مكاتب الاستشارات والدراسات الهندسية للتكييف وحساب الأحمال | DuctedExpert.com",
            metaDesc: "ابحث عن مكتب استشارات هندسية معتمد لحساب الأحمال الحرارية، تصميم شبكات مجاري الهواء وتدقيق كفاءة الطاقة للمباني.",
            heroTitle1: "المكاتب الهندسية",
            heroTitle2: "والاستشارات الحرارية CVC",
            heroLead: "تحسين الراحة الحرارية، تقليل استهلاك الطاقة، وضمان كفاءة أنظمة التكييف في المباني الجديدة والمشاريع المجددة.",
            heroDesc: "حسابات دقيقة للأحمال الحرارية، تصميم شبكات مجاري الهواء (الدكت)، مخططات VRV/VRF، وتدقيق كفاءة الطاقة مع نخبة المكاتب المعتمدة.",
            findOfficeBtn: "البحث عن مكتب استشاري",
            joinOfficeBtn: "تسجيل مكتبي الهندسي",
            roleTitle: "ما هو دور مكتب الاستشارات الهندسية الحرارية؟",
            roleText: "يقوم المكتب الهندسي بدراسة الغلاف الحراري للمبنى، وحساب سعات أجهزة التكييف والتهوية بدقة، وتصميم مسارات الهواء ومقاسات الدكت لضمان أقصى درجات الهدوء وتوافق المنظومة مع الكود الهندسي.",
            roleQuote: "\"الهدف: أقصى درجات الراحة الحرارية بأقل استهلاك كهربائي مع منظومة تكييف موثوقة تدوم لسنوات طويلة.\"",
            studiesTitle: "ما هي الدراسات الهندسية التي يقدمها خبراؤنا؟",
            studiesList: [
                "حساب الأحمال الحرارية للتبريد والتدفئة للمباني",
                "تصميم وحساب مقاسات شبكات مجاري الهواء (Duct Sizing)",
                "تصميم أنظمة التدفق المتغير VRV / VRF والمضخات الحرارية",
                "مخططات تنفيذية هندسية ثنائية وثلاثية الأبعاد (CAD / BIM)",
                "دراسات كفاءة الطاقة والامتثال للمواصفات القياسية",
                "الإشراف الميداني على التركيب واختبارات التشغيل (Commissioning)"
            ]
        },
        signup: {
            metaTitle: "تسجيل المحترفين - انضم إلى شبكة DuctedExpert.com | مقاولي التكييف والمكاتب الهندسية",
            metaDesc: "انضم إلى شبكة DuctedExpert.com العالمية كمقاول تكييف مركزي أو مكتب استشارات هندسية واستقبل عملاء مباشرين بنسبة 0% عمولة.",
            visionTitle: "رؤيتنا",
            visionP1: "سوق التكييف والهندسة الحرارية تطور بسرعة. بين الحملات الإعلانية المكلفة ومنصات بيع العملاء التي تعيد بيع نفس الطلب لعشر شركات متنافسة، تستحق الشركات المتميزة نموذجاً عادلاً ومباشراً.",
            visionP2: "في DuctedExpert.com، نوفر للمقاولين والمكاتب الهندسية منصة شفافة بـ 0% عمولة، مع قوة ظهور حقيقية على جوجل للوصول إلى عملاء مباشرين.",
            visionBoxTitle: "نموذجنا الشفاف في نقاط:",
            visionBullets: [
                "0% عمولة على المبيعات وعقود المشاريع",
                "تواصل مباشر بينك وبين العميل دون أي وسيط",
                "صفحة متقدمة مهيأة للظهور في محركات البحث (SEO)",
                "أدوات كتابة المقالات والتحليل بالذكاء الاصطناعي"
            ],
            promoBanner: "⚡ عرض امتياز خبراء التكييف: 1,200 € / سنوياً بدلاً من 1,550 € • خصم فوري 350 €",
            chooseTitle1: "اختر الباقة المناسبة",
            chooseTitleHighlight: "لنشاط شركتك",
            chooseTitle2: "وابدأ الآن",
            chooseSubtitle: "تسجيل فوري وشفاف بدون أي التزامات مخفية",
            zeroCommissionBadge: "0% عمولة على عقودك",
            recommendedBadge: "الأكثر طلباً",
            freeLabel: "مجاناً",
            first100Badge: "أول 100 مكتب",
            yearly: "سنوي",
            monthly: "شهري",
            perYearExclTax: " / سنوياً (غير شامل الضريبة)",
            perMonthExclTax: " / شهرياً (غير شامل الضريبة)",
            privilegeRate: "تعرفة تفضيلية",
            partnerOfferBadge: "عرض امتياز الشركاء",
            partnerOfferSubtitle: "تعرفة سنوية تفضيلية مضمونة",
            partnerOfferTextBefore: "استفد من ",
            partnerOfferDiscountBold: "خصم فوري بقيمة 350 €",
            partnerOfferTextMiddle: " على السعر الأساسي البالغ ",
            partnerOfferBaseRateBold: "1,550 € غير شامل الضريبة / سنوياً",
            commitmentTitleYearly: "اشتراك سنوي قابل للتجديد.",
            commitmentTitleMonthly: "التزام لمدة 12 شهراً قابل للتجديد.",
            commitmentCancelYearly: "إمكانية الإلغاء قبل شهر واحد من تاريخ التجديد السنوي.",
            commitmentCancelMonthly: "إمكانية الإلغاء قبل شهر واحد من نهاية العقد.",
            selectOfferBtn: "اختيار هذا العرض",
            selectExpertOfferBtn: "اختيار باقة الخبير",
            selectedBtn: "تم الاختيار ✓",
            officeCardTitle: "مكتب استشارات هندسية",
            officeCardSub: "لدراسات وتصاميم التكييف والأحمال الحرارية",
            officeFeatures: [
                "0% عمولة على تواصل العملاء",
                "0 إعادة بيع لبيانات العملاء",
                "ظهور دولي على منصة DuctedExpert.com",
                "صفحة مهنية مخصصة للمكتب",
                "إنشاء 10 مقالات شهرياً (مهيأة لمحركات البحث SEO)",
                "نطاق عمل موسع محلياً ودولياً",
                "مساعد الذكاء الاصطناعي: توليد متكامل للمحتوى",
                "تحسين محركات البحث القياسي (SEO)",
                "عملاء وطلبات تواصل غير محدودة",
                "تصنيف مخصص لمكاتب الدراسات والاستشارات الحرارية"
            ],
            hvacCardTitle: "مقاول تكييف مركزي ومضخات حرارية",
            hvacCardSub: "لشركات التركيب والصيانة المعتمدة",
            hvacFeatures: [
                "0% عمولة على تواصل العملاء",
                "0 إعادة بيع لبيانات العملاء",
                "أداة تدقيق SEO وتحليل المنافسين مباشرة",
                "أولوية ظهور SEO حقيقية وقابلة للقياس",
                "ظهور مميز Premium (الموقع + الخريطة التفاعلية)",
                "شارة خبير معتمد بارزة (لتعزيز ثقة العملاء)",
                "إنشاء 10 مقالات شهرياً (مهيأة لمحركات البحث SEO)",
                "مساعد الذكاء الاصطناعي: توليد متكامل للمحتوى",
                "طلبات عملاء مؤهلة وموجهة لمشاريع التركيب",
                "العميل يختار شركتك ويتواصل معك مباشرة",
                "جميع مميزات وأدوات المنصة مشمولة"
            ],
            step1Title: "بيانات الحساب والمسؤول",
            step1Badge: "الخطوة 1 من 2",
            step2Badge: "الخطوة 2 من 2",
            fast2StepBadge: "تسجيل سريع في خطوتين",
            fast2StepText: "أكمل تسجيلك في أقل من دقيقتين: سيتصل بك أحد مستشارينا بعد ذلك لكتابة ملف شركتك بالكامل وإعداد كافة بياناتك وتخصصاتك المهنية.",
            advisorBoxBold: "مرافقة مخصصة مشمولة:",
            advisorBoxText: "فور إتمام تسجيلك، سيتصل بك أحد مستشارينا لإعداد وصياغة العرض الكامل لشركتك وضبط جميع تخصصاتك التقنية.",
            advisorCallIncluded: "اتصال من مستشار مخصص لصياغة ملف شركتك واستكمال بياناتك",
            noCardImmediateNote: "بدون بطاقة بنكية • تفعيل فوري",
            paymentCanceledTitle: "⚠️ لم تكتمل عملية الدفع",
            paymentCanceledText: "لم يتم خصم أي مبلغ ولم يتم إنشاء أي حساب غير مكتمل. يمكنك استكمال التسجيل أدناه بكل حرية أو التواصل معنا عبر contact@ductedexpert.com.",
            autoConnectedBadge: "تم تسجيل دخولك تلقائياً إلى حسابك",
            confirmationEmailSentTitle: "📩 تم إرسال بريد التأكيد:",
            confirmationEmailSentText: "تم للتو إرسال رسالة تأكيد التسجيل إلى بريدك الإلكتروني من منصة DuctedExpert.com.",
            nextStepBold: "الخطوة التالية المهمة:",
            nextStepText: "انتقل الآن إلى مساحة المحترفين لاستكمال ملف شركتك (إضافة الشعار، صور المشاريع المنفذة، نطاق التغطية، ونشر أولى مقالات الـ SEO الخاصة بك).",
            goToProSpaceBtn: "استكمال ملف شركتي في مساحة المحترفين ➜",
            verifyingPaymentTitle: "جاري تفعيل حسابك...",
            verifyingPaymentText: "يتم الآن التحقق من عملية الدفع عبر Stripe، وإنشاء ملفك كخبير معتمد، وتسجيل دخولك تلقائياً إلى لوحة التحكم.",
            paymentPendingTitle: "جاري التحقق من عملية الدفع",
            paymentPendingHelp: "تم إشعار فريقنا تلقائياً. عند الحاجة يمكنك مراسلتنا عبر contact@ductedexpert.com.",
            backToSignupBtn: "العودة إلى صفحة التسجيل",
            paymentSuccessTitle: "تم تأكيد التسجيل والدفع بنجاح!",
            paymentSuccessSubtitle: "شكراً لك! تم تفعيل اشتراكك وأصبح حساب شركتك على DuctedExpert.com جاهزاً للعمل.",
            repNameLabel: "اسم المفوض / المسؤول",
            emailLabel: "البريد الإلكتروني للعمل",
            phoneLabel: "رقم الجوال",
            passwordLabel: "كلمة المرور",
            confirmPasswordLabel: "تأكيد كلمة المرور",
            step2Title: "بيانات الشركة أو المؤسسة",
            countryLabel: "الدولة",
            companyIdLabel: "رقم السجل التجاري / الترخيص (اختياري)",
            companyIdPlaceholder: "رقم السجل التجاري أو الرخصة المهنية",
            companyNameLabel: "اسم الشركة",
            taxNumberLabel: "الرقم الضريبي (اختياري)",
            addressLabel: "عنوان المقر الرئيسي",
            postalCodePlaceholder: "الرمز البريدي",
            cityPlaceholder: "المدينة",
            descriptionLabel: "نبذة عن الشركة وسابقة الأعمال",
            descriptionPlaceholder: "صف نشاطكم، سنوات الخبرة، وأبرز المشاريع المنفذة...",
            step3Title: "3. الأنظمة والتخصصات المعتمدة",
            buildingsHeading: "أنواع المباني والمشاريع المنفذة",
            technologiesHeading: "أنظمة التكييف والتهوية المعتمدة",
            interventionsHeading: "مجالات العمل والخدمات",
            brandsHeading: "الماركات العالمية المعتمدة",
            certificationsHeading: "التراخيص والشهادات المهنية",
            summaryTitle: "ملخص الطلب",
            selectedPlanLabel: "الباقة المختارة",
            subtotalExclTax: "المبلغ قبل الضريبة:",
            vatLabel: "ضريبة القيمة المضافة:",
            totalInclTax: "الإجمالي شامل الضريبة:",
            noHiddenRenewal: "بدون أي تجديد تلقائي مخفي",
            instantVisibility: "ظهور فوري فور التفعيل",
            techSupportIncluded: "دعم فني مخصص مشمول",
            promoCodeLabel: "رمز الشريك / الخصم (اختياري)",
            submitFreeBtn: "تفعيل باقتي المجانية (بدون بطاقة)",
            submitPayBtn: "الدفع والتأكيد",
            secureStripeNote: "دفع مشفر وآمن عبر Stripe",
            termsAcceptNote: "بالتأكيد، فإنك توافق على الشروط العامة للاستخدام وسياسة الخصوصية.",
            requiredFieldsAlert: "يرجى استكمال كافة الحقول الإلزامية المطلوبة (*).",
            passwordMismatchAlert: "كلمتا المرور غير متطابقتين.",
            successTitle: "تم تأكيد تسجيل المكتب الهندسي بنجاح!",
            successText: "أهلاً بك! تم تسجيل مكتبك الهندسي في شبكة DuctedExpert.com بنجاح. سيتصل بك أحد مستشارينا قريباً لمرافقتك.",
            backHomeBtn: "العودة إلى الصفحة الرئيسية",
        },
        footer: {
            legalNotice: "الإشعار القانوني",
            privacyPolicy: "سياسة الخصوصية",
            cookiesPolicy: "سياسة ملفات تعريف الارتباط",
            termsOfUse: "شروط الاستخدام العامة",
            termsOfSale: "الشروط العامة للبيع",
            findInstaller: "دليل مقاولي التكييف",
            whyDuctedExpert: "لماذا DuctedExpert.com",
            contact: "اتصل بنا",
            proSpace: "مساحة المحترفين",
            rightsReserved: "جميع الحقوق محفوظة."
        }
    }
};

export function getDictionary(locale?: string | null) {
    if (isValidLocale(locale)) {
        return DICTIONARY[locale];
    }
    return DICTIONARY[DEFAULT_LOCALE];
}
