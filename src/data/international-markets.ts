export interface MarketCity {
    slug: string;
    name: string;
    localizedName?: Record<string, string>;
    region?: string;
    population?: number;
    summerHighC: number;
    winterLowC: number;
    priceLow: number;
    priceHigh: number;
    grantName?: Record<string, string>;
    grantAmount?: string;
    buildingTypeTip: Record<string, string>;
}

export interface MarketCountry {
    slug: string;
    code: string;
    name: Record<string, string>;
    defaultLocale: string;
    currency: {
        code: string;
        symbol: string;
        rateToEur?: number;
    };
    primaryTerm: Record<string, string>;
    grantName: Record<string, string>;
    grantAmount: string;
    cities: MarketCity[];
}

export function getCityDisplayName(city: MarketCity, locale: string): string {
    return city.localizedName?.[locale] || city.name;
}

export function getCityGrantInfo(country: MarketCountry, city: MarketCity, locale: string): { title: string; amount: string } {
    const title = city.grantName?.[locale] || city.grantName?.en || country.grantName[locale] || country.grantName.en;
    let amount = city.grantAmount || country.grantAmount;
    if (locale === "de" && amount === "up to 70%") amount = "bis zu 70 %";
    if (locale === "de" && amount === "up to CHF 10,000") amount = "bis zu CHF 10’000";
    if (locale === "it" && amount === "up to CHF 10,000") amount = "fino a CHF 10.000";
    if (locale === "en") {
        if (amount === "hasta 3.000 €") amount = "up to €3,000";
        else if (amount === "fino al 50–65%") amount = "up to 50–65%";
        else if (amount === "jopa 2 250 €") amount = "up to €2,250";
        else if (country.code === "SA" && /[\u0600-\u06FF]/.test(amount)) amount = "up to 40% power savings";
        else if (country.code === "AE" && /[\u0600-\u06FF]/.test(amount)) amount = "up to 45% cooling savings";
        else if (country.code === "QA" && /[\u0600-\u06FF]/.test(amount)) amount = "up to 35% power savings";
        else if (country.code === "MA" && /[\u0600-\u06FF]/.test(amount)) amount = "up to 35% energy savings";
    }
    return { title, amount };
}

export const INTERNATIONAL_MARKETS: MarketCountry[] = [
    // ==========================================
    // UNITED KINGDOM
    // ==========================================
    {
        slug: "united-kingdom",
        code: "GB",
        name: {
            en: "United Kingdom",
            de: "Vereinigtes Königreich",
            es: "Reino Unido",
            it: "Regno Unito",
            fi: "Yhdistynyt kuningaskunta",
            ar: "المملكة المتحدة",
        },
        defaultLocale: "en",
        currency: { code: "GBP", symbol: "£" },
        primaryTerm: {
            en: "Concealed Ducted Air Conditioning & Central VRF Heat Pumps",
            de: "Verdeckte Kanal-Klimaanlagen & VRF-Zonensysteme",
            es: "Aire Acondicionado por Conductos y Climatización VRF",
            it: "Climatizzazione Canalizzata Invisibile e Sistemi VRF",
            fi: "Kanavailmastointi ja Piilotetut Lämpöpumppujärjestelmät",
            ar: "أنظمة التكييف المخفي (كونسيلد / دكت) والتكييف المركزي VRF",
        },
        grantName: {
            en: "Boiler Upgrade Scheme (BUS) & 0% VAT Energy-Saving Relief",
            de: "Boiler Upgrade Scheme (BUS) Förderprogramm",
            es: "Programa Oficial Boiler Upgrade Scheme (BUS)",
            it: "Incentivo Statale Boiler Upgrade Scheme (BUS)",
            fi: "Boiler Upgrade Scheme (BUS) -energia-avustus",
            ar: "برنامج الدعم الحكومي البريطاني Boiler Upgrade Scheme",
        },
        grantAmount: "£7,500",
        cities: [
            { slug: "london", name: "London", localizedName: { es: "Londres", it: "Londra", fi: "Lontoo", ar: "لندن" }, region: "Greater London", population: 8982000, summerHighC: 25, winterLowC: 2, priceLow: 9500, priceHigh: 18000, buildingTypeTip: { en: "Victorian and Edwardian townhouses & modern apartments engineered with slim ceiling plenum ductwork and linear slot diffusers." } },
            { slug: "birmingham", name: "Birmingham", localizedName: { ar: "برمنغهام" }, region: "West Midlands", population: 1149000, summerHighC: 23, winterLowC: 1, priceLow: 8500, priceHigh: 15500, buildingTypeTip: { en: "Semi-detached properties and detached suburban residences fitted with multi-zone concealed ducted heat pumps." } },
            { slug: "manchester", name: "Manchester", localizedName: { ar: "مانشستر" }, region: "Greater Manchester", population: 553000, summerHighC: 22, winterLowC: 1, priceLow: 8500, priceHigh: 15000, buildingTypeTip: { en: "Converted industrial lofts, terraces, and modern urban low-carbon homes with balanced static-pressure ducting." } },
            { slug: "leeds", name: "Leeds", localizedName: { ar: "ليدز" }, region: "West Yorkshire", population: 789000, summerHighC: 22, winterLowC: 0, priceLow: 8000, priceHigh: 14500, buildingTypeTip: { en: "Stone-built period homes and newly built residential estates with concealed ceiling climate systems." } },
            { slug: "glasgow", name: "Glasgow", localizedName: { ar: "غلاسكو" }, region: "Scotland", population: 635000, summerHighC: 20, winterLowC: -1, priceLow: 9000, priceHigh: 16000, buildingTypeTip: { en: "High-ceiling tenement flats and detached Scottish villas requiring cold-climate inverter heat pump sizing." } },
            { slug: "liverpool", name: "Liverpool", localizedName: { ar: "ليفربول" }, region: "Merseyside", population: 498000, summerHighC: 21, winterLowC: 2, priceLow: 8000, priceHigh: 14500, buildingTypeTip: { en: "Georgian terraces and waterfront apartment complexes with whisper-quiet concealed fan coil units." } },
            { slug: "bristol", name: "Bristol", localizedName: { ar: "بريستول" }, region: "South West", population: 467000, summerHighC: 24, winterLowC: 2, priceLow: 8500, priceHigh: 16000, buildingTypeTip: { en: "Low-carbon architectural retrofits and period Clifton townhouses with room-by-room damper zoning." } },
            { slug: "edinburgh", name: "Edinburgh", localizedName: { es: "Edimburgo", it: "Edimburgo", ar: "إدنبرة" }, region: "Scotland", population: 524000, summerHighC: 20, winterLowC: -1, priceLow: 9200, priceHigh: 16500, buildingTypeTip: { en: "Heritage stone apartments and suburban residences where external facade and interior conservation rules favor concealed ducting." } },
            { slug: "newcastle", name: "Newcastle upon Tyne", localizedName: { ar: "نيوكاسل" }, region: "North East", population: 300000, summerHighC: 21, winterLowC: 0, priceLow: 7800, priceHigh: 14000, buildingTypeTip: { en: "Tyneside properties and high-efficiency residential builds utilizing high-SCOP ducted inverter systems." } },
            { slug: "sheffield", name: "Sheffield", localizedName: { ar: "شيفيلد" }, region: "South Yorkshire", population: 584000, summerHighC: 22, winterLowC: 1, priceLow: 8000, priceHigh: 14500, buildingTypeTip: { en: "Multi-level residences requiring precision static-pressure airflow balancing across floors." } },
            { slug: "belfast", name: "Belfast", localizedName: { ar: "بلفاست" }, region: "Northern Ireland", population: 343000, summerHighC: 20, winterLowC: 1, priceLow: 8000, priceHigh: 14500, buildingTypeTip: { en: "Detached family homes and coastal residential developments with corrosion-protected outdoor condensers." } },
            { slug: "nottingham", name: "Nottingham", localizedName: { ar: "نوتنغهام" }, region: "East Midlands", population: 331000, summerHighC: 23, winterLowC: 1, priceLow: 8000, priceHigh: 14500, buildingTypeTip: { en: "Suburban detached houses and family residences upgrading to zoned concealed ducted HVAC." } },
            { slug: "southampton", name: "Southampton", localizedName: { ar: "ساوثهامبتون" }, region: "Hampshire", population: 269000, summerHighC: 24, winterLowC: 3, priceLow: 8500, priceHigh: 15500, buildingTypeTip: { en: "South Coast properties engineered for peak summer cooling and winter heat pump efficiency." } },
            { slug: "cambridge", name: "Cambridge", localizedName: { ar: "كامبريدج" }, region: "Cambridgeshire", population: 145000, summerHighC: 24, winterLowC: 1, priceLow: 9500, priceHigh: 17500, buildingTypeTip: { en: "High-specification residences and Passivhaus-grade renovations with smart VRF/ducted climate control." } },
            { slug: "oxford", name: "Oxford", localizedName: { ar: "أكسفورد" }, region: "Oxfordshire", population: 162000, summerHighC: 24, winterLowC: 1, priceLow: 9500, priceHigh: 17500, buildingTypeTip: { en: "Character properties requiring invisible architectural grille integration and ultra-low dB(A) operation." } },
        ]
    },

    // ==========================================
    // UNITED STATES
    // ==========================================
    {
        slug: "united-states",
        code: "US",
        name: {
            en: "United States",
            de: "Vereinigte Staaten",
            es: "Estados Unidos",
            it: "Stati Uniti",
            fi: "Yhdysvallat",
            ar: "الولايات المتحدة",
        },
        defaultLocale: "en",
        currency: { code: "USD", symbol: "$" },
        primaryTerm: {
            en: "Central Ducted HVAC, Concealed Air Handlers & VRF Multi-Zone Systems",
            de: "Zentrale Kanal-Klimaanlagen & VRF-Inverter-Systeme",
            es: "Aire Acondicionado Central por Conductos y Sistemas VRF",
            it: "Climatizzazione Canalizzata Centrale e Sistemi VRF Inverter",
            fi: "Keskuskanavailmastointi ja VRF-Lämpöpumppujärjestelmät",
            ar: "هندسة التكييف المركزي المخفي (دكت) وأنظمة VRF متعددة المناطق",
        },
        grantName: {
            en: "Federal 25C Energy Efficient Home Improvement Tax Credit & Utility Rebates",
            de: "US-Bundessteuergutschrift Section 25C & Energieversorger-Prämien",
            es: "Crédito Fiscal Federal 25C e Incentivos Estatales HVAC",
            it: "Credito d'Imposta Federale USA 25C e Incentivi Energetici",
            fi: "Yhdysvaltain liittovaltion 25C-verohyvitys",
            ar: "الائتمان الضريبي الفيدرالي الأمريكي 25C لكفاءة أنظمة التكييف",
        },
        grantAmount: "up to $2,000",
        cities: [
            { slug: "new-york", name: "New York", localizedName: { es: "Nueva York", ar: "نيويورك" }, region: "NY", population: 8336817, summerHighC: 30, winterLowC: -2, priceLow: 13000, priceHigh: 28000, buildingTypeTip: { en: "Brownstones, co-op apartments, and high-rises engineered with compact soffit ducted fan coils and Manual J/D calculations." } },
            { slug: "los-angeles", name: "Los Angeles", localizedName: { es: "Los Ángeles", ar: "لوس أنجلوس" }, region: "CA", population: 3822238, summerHighC: 31, winterLowC: 9, priceLow: 12500, priceHigh: 25000, buildingTypeTip: { en: "Mid-century residences and luxury hillside villas designed for California Title 24 compliance and high-SEER2 multi-zone ducting." } },
            { slug: "houston", name: "Houston", localizedName: { ar: "هيوستن" }, region: "TX", population: 2304580, summerHighC: 35, winterLowC: 7, priceLow: 11000, priceHigh: 22000, buildingTypeTip: { en: "Humid subtropical climate requiring latent load dehumidification, sealed insulated trunks, and variable-speed air handlers." } },
            { slug: "chicago", name: "Chicago", localizedName: { ar: "شيكاغو" }, region: "IL", population: 2665039, summerHighC: 29, winterLowC: -7, priceLow: 12000, priceHigh: 24000, buildingTypeTip: { en: "Cold-climate inverter ducted heat pumps delivering full heating capacity down to -15°F (-26°C)." } },
            { slug: "phoenix", name: "Phoenix", localizedName: { ar: "فينيكس" }, region: "AZ", population: 1644409, summerHighC: 42, winterLowC: 8, priceLow: 12000, priceHigh: 23000, buildingTypeTip: { en: "High-ambient desert cooling systems engineered for 115°F+ peak sensible loads and low external static pressure." } },
            { slug: "dallas", name: "Dallas", localizedName: { ar: "دالاس" }, region: "TX", population: 1304379, summerHighC: 36, winterLowC: 3, priceLow: 11500, priceHigh: 22500, buildingTypeTip: { en: "Expansive single-family homes with conditioned attic ductwork and motorized room-by-room zone dampers." } },
            { slug: "miami", name: "Miami", localizedName: { ar: "ميامي" }, region: "FL", population: 449514, summerHighC: 33, winterLowC: 16, priceLow: 11500, priceHigh: 23000, buildingTypeTip: { en: "Year-round tropical cooling with marine-grade coil coatings, vapor-sealed plenums, and whole-home humidity control." } },
            { slug: "austin", name: "Austin", localizedName: { ar: "أوستن" }, region: "TX", population: 974447, summerHighC: 36, winterLowC: 5, priceLow: 12000, priceHigh: 24000, buildingTypeTip: { en: "Custom modern builds integrating smart VRF zoning dampers with Manual J, S, and D engineering." } },
            { slug: "atlanta", name: "Atlanta", localizedName: { ar: "أتلانتا" }, region: "GA", population: 499127, summerHighC: 32, winterLowC: 2, priceLow: 11000, priceHigh: 22000, buildingTypeTip: { en: "Craftsman homes and multi-story suburban residences eliminating upper-floor hot spots via zoned ducted air handlers." } },
            { slug: "san-diego", name: "San Diego", localizedName: { ar: "سان دييغو" }, region: "CA", population: 1386932, summerHighC: 26, winterLowC: 10, priceLow: 13000, priceHigh: 26000, buildingTypeTip: { en: "Coastal and inland microclimates maximizing solar-paired inverter central heat pump efficiency." } },
            { slug: "san-francisco", name: "San Francisco", localizedName: { ar: "سان فرانسيسكو" }, region: "CA", population: 808437, summerHighC: 22, winterLowC: 8, priceLow: 14500, priceHigh: 29000, buildingTypeTip: { en: "Historic bay-area homes electrifying from gas furnaces to slim concealed horizontal ducted heat pumps." } },
            { slug: "seattle", name: "Seattle", localizedName: { ar: "سياتل" }, region: "WA", population: 749256, summerHighC: 26, winterLowC: 2, priceLow: 13000, priceHigh: 26000, buildingTypeTip: { en: "Pacific Northwest electrification retrofits pairing quiet concealed ducted air handlers with ERV fresh-air filtration." } },
            { slug: "las-vegas", name: "Las Vegas", localizedName: { ar: "لاس فيغاس" }, region: "NV", population: 656274, summerHighC: 41, winterLowC: 4, priceLow: 11500, priceHigh: 22500, buildingTypeTip: { en: "High-SEER2 variable-capacity ducted systems engineered for extreme desert cooling loads." } },
            { slug: "denver", name: "Denver", localizedName: { ar: "دنفر" }, region: "CO", population: 713252, summerHighC: 31, winterLowC: -8, priceLow: 13000, priceHigh: 25000, buildingTypeTip: { en: "High-altitude air-density CFM corrections and cold-climate inverter central heat pump engineering." } },
            { slug: "tampa", name: "Tampa", localizedName: { ar: "تامبا" }, region: "FL", population: 398173, summerHighC: 33, winterLowC: 11, priceLow: 11000, priceHigh: 21500, buildingTypeTip: { en: "Gulf Coast residences with variable-speed dehumidifying ducted air conditioning and anti-condensation grilles." } },
        ]
    },

    // ==========================================
    // CANADA (Strict Provincial Subsidy Accuracy!)
    // ==========================================
    {
        slug: "canada",
        code: "CA",
        name: {
            en: "Canada",
            de: "Kanada",
            es: "Canadá",
            it: "Canada",
            fi: "Kanada",
            ar: "كندا",
        },
        defaultLocale: "en",
        currency: { code: "CAD", symbol: "CA$" },
        primaryTerm: {
            en: "Cold-Climate Central Ducted Heat Pumps & Zoned HVAC Engineering",
            de: "Zentrale Kaltklima-Kanalwärmepumpen & HLK-Fachplanung",
            es: "Bombas de Calor Centrales por Conductos para Clima Frío",
            it: "Pompe di Calore Canalizzate Centrali per Climi Rigidi",
            fi: "Kylmän Ilmaston Keskuskanavalämpöpumput ja LVI-Suunnittelu",
            ar: "أنظمة التكييف المركزي والمضخات الحرارية للمناخ البارد",
        },
        grantName: {
            en: "Provincial Heat Pump Rebates (CleanBC, Ontario Home Efficiency, LogisVert QC, Alberta CEIP)",
            de: "Provinzielle Wärmepumpen-Förderprogramme in Kanada",
            es: "Subvenciones Provinciales Canadienses para Bombas de Calor",
            it: "Incentivi Provinciali Canadesi per Pompe di Calore Canalizzate",
            fi: "Kanadan maakunnalliset lämpöpumppuavustukset",
            ar: "برامج الدعم الإقليمية الكندية لأنظمة التكييف والمضخات الحرارية",
        },
        grantAmount: "up to CA$6,700",
        cities: [
            {
                slug: "montreal",
                name: "Montreal",
                localizedName: { es: "Montreal", ar: "مونتريال" },
                region: "QC",
                population: 1762949,
                summerHighC: 27,
                winterLowC: -14,
                priceLow: 12500,
                priceHigh: 22000,
                grantName: {
                    en: "Hydro-Québec LogisVert Efficient Homes Subsidy",
                    de: "Hydro-Québec LogisVert Effizienz-Zuschuss",
                    es: "Subvención Hydro-Québec LogisVert (Quebec)",
                    it: "Incentivo Hydro-Québec LogisVert (Quebec)",
                    fi: "Hydro-Québec LogisVert -energiatuki",
                    ar: "برنامج دعم هيدرو-كيبيك LogisVert لكفاءة المنازل",
                },
                grantAmount: "up to CA$6,700",
                buildingTypeTip: {
                    en: "Montreal triplexes, single-family homes, and condos engineered with central cold-climate ducted heat pumps rated down to -30°C and eligible for Hydro-Québec LogisVert rebates.",
                },
            },
            {
                slug: "quebec-city",
                name: "Quebec City",
                localizedName: { de: "Québec", es: "Ciudad de Quebec", it: "Québec", ar: "مدينة كيبيك" },
                region: "QC",
                population: 549459,
                summerHighC: 25,
                winterLowC: -17,
                priceLow: 12000,
                priceHigh: 21500,
                grantName: {
                    en: "Hydro-Québec LogisVert Cold-Climate Heat Pump Program",
                    de: "Hydro-Québec LogisVert Kaltklima-Förderung",
                    es: "Programa Hydro-Québec LogisVert Clima Frío",
                    it: "Programma Hydro-Québec LogisVert Clima Rigido",
                    fi: "Hydro-Québec LogisVert -lämpöpumpputuki",
                    ar: "برنامج هيدرو-كيبيك LogisVert للمضخات الحرارية",
                },
                grantAmount: "up to CA$6,700",
                buildingTypeTip: {
                    en: "Detached residences upgraded with sub-zero central ducted inverter heat pumps qualified under Quebec energy performance standards and LogisVert.",
                },
            },
            {
                slug: "laval",
                name: "Laval",
                localizedName: { ar: "لافال" },
                region: "QC",
                population: 438366,
                summerHighC: 27,
                winterLowC: -14,
                priceLow: 12000,
                priceHigh: 21000,
                grantName: {
                    en: "Hydro-Québec LogisVert Efficient Homes Subsidy",
                    de: "Hydro-Québec LogisVert Effizienz-Zuschuss",
                    es: "Subvención Hydro-Québec LogisVert (Quebec)",
                    it: "Incentivo Hydro-Québec LogisVert (Quebec)",
                    fi: "Hydro-Québec LogisVert -energiatuki",
                    ar: "برنامج دعم هيدرو-كيبيك LogisVert",
                },
                grantAmount: "up to CA$6,700",
                buildingTypeTip: {
                    en: "Suburban residential properties with generous attic and basement plenum clearances ideal for multi-zone central ducted heat pumps.",
                },
            },
            {
                slug: "toronto",
                name: "Toronto",
                localizedName: { ar: "تورونتو" },
                region: "ON",
                population: 2794356,
                summerHighC: 27,
                winterLowC: -7,
                priceLow: 13000,
                priceHigh: 24000,
                grantName: {
                    en: "Ontario Home Efficiency Rebate & Enbridge Sustain Incentives",
                    de: "Ontario Home Efficiency & Enbridge Förderprogramm",
                    es: "Programa Ontario Home Efficiency e Incentivos Enbridge",
                    it: "Incentivi Ontario Home Efficiency & Enbridge",
                    fi: "Ontarion Home Efficiency & Enbridge -energiatuki",
                    ar: "برنامج كفاءة المنازل في أونتاريو وحوافز Enbridge",
                },
                grantAmount: "up to CA$4,500",
                buildingTypeTip: {
                    en: "Detached and semi-detached GTA homes converting forced-air gas furnaces to hybrid or all-electric central ducted inverter heat pumps.",
                },
            },
            {
                slug: "ottawa",
                name: "Ottawa",
                localizedName: { ar: "أوتاوا" },
                region: "ON",
                population: 1017449,
                summerHighC: 27,
                winterLowC: -14,
                priceLow: 12500,
                priceHigh: 23000,
                grantName: {
                    en: "Ontario Home Efficiency Rebate & Enbridge Heat Pump Program",
                    de: "Ontario Home Efficiency & Enbridge Wärmepumpen-Förderung",
                    es: "Reembolso Ontario Home Efficiency y Enbridge",
                    it: "Programma Ontario Home Efficiency & Enbridge",
                    fi: "Ontarion Home Efficiency & Enbridge -avustus",
                    ar: "حوافز كفاءة الطاقة في أونتاريو وبرنامج Enbridge",
                },
                grantAmount: "up to CA$4,500",
                buildingTypeTip: {
                    en: "Capital-region residences engineered for wide seasonal swings, combining humid summer dehumidification with sub-zero winter heating.",
                },
            },
            {
                slug: "vancouver",
                name: "Vancouver",
                localizedName: { ar: "فانكوفر" },
                region: "BC",
                population: 662248,
                summerHighC: 23,
                winterLowC: 2,
                priceLow: 14000,
                priceHigh: 26000,
                grantName: {
                    en: "CleanBC Better Homes & BC Hydro Heat Pump Rebates",
                    de: "CleanBC Better Homes & BC Hydro Förderprogramm",
                    es: "Subvenciones CleanBC Better Homes y BC Hydro",
                    it: "Incentivi CleanBC Better Homes e BC Hydro",
                    fi: "CleanBC Better Homes & BC Hydro -lämpöpumpputuki",
                    ar: "برنامج دعم CleanBC وBC Hydro في كولومبيا البريطانية",
                },
                grantAmount: "up to CA$6,000",
                buildingTypeTip: {
                    en: "Temperate coastal BC homes achieving peak SCOP performance with ultra-quiet concealed central ducted heat pumps eligible for CleanBC & BC Hydro rebates.",
                },
            },
            {
                slug: "calgary",
                name: "Calgary",
                localizedName: { ar: "كالغاري" },
                region: "AB",
                population: 1306784,
                summerHighC: 24,
                winterLowC: -15,
                priceLow: 12500,
                priceHigh: 23000,
                grantName: {
                    en: "Alberta Energy Efficiency & Clean Energy Improvement Program (CEIP)",
                    de: "Alberta Energy Efficiency & CEIP-Förderprogramm",
                    es: "Programa Alberta Energy Efficiency y CEIP",
                    it: "Programma Alberta Energy Efficiency & CEIP",
                    fi: "Albertan CEIP-energiatehokkuusohjelma",
                    ar: "برنامج كفاءة الطاقة في ألبرتا ومبادرة CEIP",
                },
                grantAmount: "CEIP Financing + Rebates",
                buildingTypeTip: {
                    en: "Cold-climate dual-fuel hybrid central ducted heat pump systems engineered for Chinook temperature swings and high-elevation air density.",
                },
            },
            {
                slug: "edmonton",
                name: "Edmonton",
                localizedName: { ar: "إدمونتون" },
                region: "AB",
                population: 1010899,
                summerHighC: 24,
                winterLowC: -16,
                priceLow: 12000,
                priceHigh: 22500,
                grantName: {
                    en: "Alberta Energy Efficiency & Edmonton CEIP Program",
                    de: "Alberta Energy Efficiency & Edmonton CEIP",
                    es: "Eficiencia Energética de Alberta y Programa CEIP",
                    it: "Alberta Energy Efficiency & Programma CEIP",
                    fi: "Albertan ja Edmontonin CEIP-energiaohjelma",
                    ar: "برنامج كفاءة الطاقة في ألبرتا وإدمونتون CEIP",
                },
                grantAmount: "CEIP Financing + Rebates",
                buildingTypeTip: {
                    en: "Heavy-duty cold-climate ducted heat pumps paired with intelligent auxiliary staging for prolonged sub-zero Alberta winters.",
                },
            },
        ]
    },

    // ==========================================
    // GERMANY
    // ==========================================
    {
        slug: "germany",
        code: "DE",
        name: {
            en: "Germany",
            de: "Deutschland",
            es: "Alemania",
            it: "Germania",
            fi: "Saksa",
            ar: "ألمانيا",
        },
        defaultLocale: "de",
        currency: { code: "EUR", symbol: "€" },
        primaryTerm: {
            en: "Concealed Ducted Air Conditioning, VRF Systems & TGA Engineering",
            de: "Kanal-Klimaanlage, Verdeckte Klimatechnik & VRF-Zonensysteme",
            es: "Aire Acondicionado por Conductos y Sistemas VRF",
            it: "Climatizzazione Canalizzata Invisibile e Sistemi VRF",
            fi: "Kanavailmastointi ja Piilotetut VRF-Järjestelmät",
            ar: "أنظمة التكييف المخفي (دكت) وهندسة التكييف المركزي VRF",
        },
        grantName: {
            en: "BAFA & KfW Federal Efficient Building Grants (BEG / GEG)",
            de: "BAFA Bundesförderung für effiziente Gebäude (BEG) & KfW-Zuschuss",
            es: "Subvenciones Federales BAFA y KfW (BEG)",
            it: "Incentivi Federali Tedeschi BAFA e KfW (BEG)",
            fi: "Saksan BAFA- ja KfW-energiatehokkuustuet",
            ar: "منح كفاءة المباني الفيدرالية الألمانية BAFA وKfW",
        },
        grantAmount: "up to 70%",
        cities: [
            { slug: "berlin", name: "Berlin", localizedName: { es: "Berlín", it: "Berlino", fi: "Berliini", ar: "برلين" }, region: "Berlin", population: 3677472, summerHighC: 25, winterLowC: -1, priceLow: 11000, priceHigh: 21000, buildingTypeTip: { de: "Altbau-Wohnungen mit abgehängten Akustikdecken und moderne KfW-Effizienzhäuser mit Einzelraum-Zonenregelung.", en: "High-ceiling Altbau apartments with suspended acoustic soffits and modern KfW efficiency residences." } },
            { slug: "munich", name: "Munich", localizedName: { de: "München", es: "Múnich", it: "Monaco di Baviera", fi: "München", ar: "ميونخ" }, region: "Bayern", population: 1488202, summerHighC: 24, winterLowC: -3, priceLow: 12500, priceHigh: 24000, buildingTypeTip: { de: "Gehobene Stadtvillen und Penthouses mit höchsten Anforderungen an Flüsterbetrieb (< 21 dB(A)) und TGA-Fachplanung.", en: "Luxury residential villas and penthouses engineered for whisper-quiet operation below 21 dB(A)." } },
            { slug: "hamburg", name: "Hamburg", localizedName: { es: "Hamburgo", it: "Amburgo", fi: "Hampuri", ar: "هامبورغ" }, region: "Hamburg", population: 1852478, summerHighC: 23, winterLowC: 0, priceLow: 11500, priceHigh: 22000, buildingTypeTip: { de: "Maritimes norddeutsches Klima mit Fokus auf präzise Entfeuchtung und GEG-konforme Luft-Luft-Wärmepumpen.", en: "Maritime northern climate emphasizing humidity regulation and GEG-compliant concealed heat pumps." } },
            { slug: "cologne", name: "Cologne", localizedName: { de: "Köln", es: "Colonia", it: "Colonia", ar: "كولونيا" }, region: "Nordrhein-Westfalen", population: 1083498, summerHighC: 25, winterLowC: 2, priceLow: 10500, priceHigh: 20500, buildingTypeTip: { de: "Rheinland-Immobilien mit sommerlichen Hitzeperioden und verdeckten Inverter-Kanalklimageräten.", en: "Rhineland properties experiencing warm summers upgraded with concealed multi-zone inverter ducted units." } },
            { slug: "frankfurt", name: "Frankfurt", localizedName: { de: "Frankfurt am Main", es: "Fráncfort", it: "Francoforte", ar: "فرانكفورت" }, region: "Hessen", population: 764104, summerHighC: 26, winterLowC: 1, priceLow: 12000, priceHigh: 23000, buildingTypeTip: { de: "Moderne Penthouses und Gewerbeflächen mit VRF/VRV-Zonensystemen und architektonischen Schlitzdurchlässen.", en: "Modern penthouses and commercial offices utilizing VRF/VRV multi-zone systems and linear slot diffusers." } },
            { slug: "stuttgart", name: "Stuttgart", localizedName: { it: "Stoccarda", ar: "شتوتغارت" }, region: "Baden-Württemberg", population: 630305, summerHighC: 25, winterLowC: 0, priceLow: 11800, priceHigh: 22500, buildingTypeTip: { de: "Kessellage mit hohen Sommertemperaturen und intelligenter KNX/Gebäudeleittechnik-Integration.", en: "Basin microclimate with elevated summer cooling loads and smart KNX building automation." } },
            { slug: "dusseldorf", name: "Düsseldorf", localizedName: { ar: "دوسلدورف" }, region: "Nordrhein-Westfalen", population: 619294, summerHighC: 25, winterLowC: 2, priceLow: 11500, priceHigh: 22000, buildingTypeTip: { de: "Architektenhäuser und Stadtvillen mit unsichtbarer Deckenintegration und raumweiser Temperaturregelung.", en: "Architect-designed residences with invisible ceiling integration and room-by-room damper control." } },
        ]
    },

    // ==========================================
    // SWITZERLAND
    // ==========================================
    {
        slug: "switzerland",
        code: "CH",
        name: {
            en: "Switzerland",
            de: "Schweiz",
            es: "Suiza",
            it: "Svizzera",
            fi: "Sveitsi",
            ar: "سويسرا",
        },
        defaultLocale: "de",
        currency: { code: "CHF", symbol: "CHF" },
        primaryTerm: {
            en: "Concealed Ducted Climate Systems & Minergie Heat Pump Engineering",
            de: "Verdeckte Kanal-Klimaanlagen & Minergie-Wärmepumpentechnik",
            es: "Climatización Invisible por Conductos y Sistemas Minergie",
            it: "Climatizzazione Canalizzata Invisibile e Pompe di Calore Minergie",
            fi: "Piilotetut Kanavailmastointi- ja Minergie-Lämpöpumppujärjestelmät",
            ar: "أنظمة التكييف المخفي ومضخات Minergie الحرارية المعتمدة",
        },
        grantName: {
            en: "Das Gebäudeprogramm & Cantonal Energy Subsidies",
            de: "Das Gebäudeprogramm & Kantonale Förderbeiträge",
            es: "Programa Suizo de Edificación y Subvenciones Cantonales",
            it: "Il Programma Edifici e Incentivi Energetici Cantonali",
            fi: "Sveitsin kantonien rakennus- ja energiatuet",
            ar: "برنامج المباني السويسري والدعم الكانتوني لكفاءة الطاقة",
        },
        grantAmount: "up to CHF 10,000",
        cities: [
            { slug: "zurich", name: "Zurich", localizedName: { de: "Zürich", es: "Zúrich", it: "Zurigo", ar: "زيورخ" }, region: "ZH", population: 421878, summerHighC: 25, winterLowC: -2, priceLow: 15000, priceHigh: 30000, buildingTypeTip: { de: "Exklusive Wohnresidenzen mit Minergie-A/P-Standard und akustisch entkoppelten Luftverteilsystemen.", it: "Residenze d'alto standing progettate secondo gli standard Minergie-A/P con distribuzione aeraulica canalizzata acusticamente disaccoppiata.", en: "High-spec residences engineered to Minergie-A/P standards with acoustically decoupled concealed air distribution." } },
            { slug: "geneva", name: "Geneva", localizedName: { de: "Genf", es: "Ginebra", it: "Ginevra", fi: "Geneve", ar: "جنيف" }, region: "GE", population: 203856, summerHighC: 26, winterLowC: 0, priceLow: 16000, priceHigh: 32000, buildingTypeTip: { de: "Repräsentative Immobilien am Genfersee mit verdeckter Zwischendecken-Klimatisierung und kantonaler Bewilligungsplanung.", it: "Proprietà di prestigio e attici sul Lago Lemano con impianti VRF canalizzati a scomparsa conformi alle normative energetiche cantonali.", en: "Lake Geneva luxury estates and penthouses with concealed suspended-ceiling VRF systems meeting cantonal energy rules." } },
            { slug: "basel", name: "Basel", localizedName: { es: "Basilea", it: "Basilea", ar: "بازل" }, region: "BS", population: 173863, summerHighC: 26, winterLowC: 1, priceLow: 14500, priceHigh: 28000, buildingTypeTip: { de: "Stadtwohnungen und Gewerbebauten unter Einhaltung strenger Schweizer Lärmschutzverordnungen (LSV).", it: "Appartamenti urbani ed edifici direzionali progettati nel pieno rispetto dell'Ordinanza svizzera contro l'inquinamento fonico (OIF).", en: "Urban residences and commercial spaces engineered for strict Swiss noise-abatement compliance." } },
            { slug: "lausanne", name: "Lausanne", localizedName: { it: "Losanna", ar: "لوزان" }, region: "VD", population: 140202, summerHighC: 25, winterLowC: 1, priceLow: 15000, priceHigh: 29000, buildingTypeTip: { de: "Moderne Hangvillen am Lac Léman mit reversiblen Kanal-Wärmepumpen und Mehrzonen-Steuerung.", it: "Ville moderne sul Lago Lemano dotate di pompe di calore canalizzate reversibili con zonizzazione intelligente stanza per stanza.", en: "Lakefront villas in Vaud utilizing reversible concealed ducted heat pumps with room-by-room smart zoning." } },
            { slug: "bern", name: "Bern", localizedName: { es: "Berna", it: "Berna", ar: "برن" }, region: "BE", population: 134506, summerHighC: 24, winterLowC: -2, priceLow: 14000, priceHigh: 27000, buildingTypeTip: { de: "Wohn- und Geschäftsimmobilien mit hocheffizienter R32/R290-Wärmepumpentechnik und verdeckter Kanalführung.", it: "Immobili residenziali e istituzionali con pompe di calore ad alta efficienza R32/R290 e canalizzazioni invisibili a controsoffitto.", en: "Residential and institutional buildings combining low-GWP heat pumps with discrete ceiling ductwork." } },
        ]
    },

    // ==========================================
    // SPAIN
    // ==========================================
    {
        slug: "spain",
        code: "ES",
        name: {
            en: "Spain",
            de: "Spanien",
            es: "España",
            it: "Spagna",
            fi: "Espanja",
            ar: "إسبانيا",
        },
        defaultLocale: "es",
        currency: { code: "EUR", symbol: "€" },
        primaryTerm: {
            en: "Concealed Ducted Air Conditioning & Multi-Zone Damper Systems",
            de: "Kanal-Klimaanlagen & Mehrzonen-Klimatechnik",
            es: "Aire Acondicionado por Conductos y Climatización Invisible Zonificada",
            it: "Climatizzazione Canalizzata Invisibile Multi-Zona",
            fi: "Kanavailmastointi ja Monivyöhykejärjestelmät",
            ar: "أنظمة التكييف المخفي (دكت) والتحكم الذكي متعدد المناطق",
        },
        grantName: {
            en: "CAEs Energy Saving Certificates & Regional Aerothermal Grants",
            de: "Spanische CAE-Energieeffizienzzertifikate & Regionalförderung",
            es: "Certificados de Ahorro Energético (CAE) y Ayudas Autonómicas RITE",
            it: "Certificati di Risparmio Energetico (CAE) e Incentivi Regionali",
            fi: "Espanjan CAE-energiansäästösertifikaatit",
            ar: "شهادات توفير الطاقة الإسبانية (CAE) وبرامج الدعم الإقليمية",
        },
        grantAmount: "hasta 3.000 €",
        cities: [
            { slug: "madrid", name: "Madrid", localizedName: { ar: "مدريد" }, region: "Comunidad de Madrid", population: 3305408, summerHighC: 34, winterLowC: 2, priceLow: 8500, priceHigh: 16500, buildingTypeTip: { es: "Pisos con preinstalación en falso techo y chalets unifamiliares con rejillas motorizadas para control térmico por estancia.", en: "Urban apartments with pre-installed ceiling ducts and detached villas upgraded with motorized room-by-room zoning." } },
            { slug: "barcelona", name: "Barcelona", localizedName: { it: "Barcellona", ar: "برشلونة" }, region: "Cataluña", population: 1636762, summerHighC: 30, winterLowC: 8, priceLow: 9000, priceHigh: 17500, buildingTypeTip: { es: "Viviendas en el Eixample y áticos modernos con difusores lineales ocultos y control avanzado de humedad costera.", en: "High-ceiling modernist apartments and penthouses featuring linear slot diffusers and coastal humidity control." } },
            { slug: "valencia", name: "Valencia", localizedName: { ar: "فالنسيا" }, region: "Comunidad Valenciana", population: 792492, summerHighC: 31, winterLowC: 7, priceLow: 8000, priceHigh: 15500, buildingTypeTip: { es: "Clima mediterráneo húmedo donde el cálculo de carga latente y el aislamiento de conductos evitan condensaciones.", en: "Humid Mediterranean coastal homes engineered with vapor-insulated ductwork and inverter dehumidification." } },
            { slug: "seville", name: "Seville", localizedName: { de: "Sevilla", es: "Sevilla", it: "Siviglia", ar: "إشبيلية" }, region: "Andalucía", population: 688711, summerHighC: 38, winterLowC: 6, priceLow: 8500, priceHigh: 16000, buildingTypeTip: { es: "Veranos de más de 40 °C que exigen equipos por conductos clase A+++ con alta presión estática disponible.", en: "Peak 40°C+ Andalusian summers requiring high-SEER ducted inverter units and precision static-pressure sizing." } },
            { slug: "malaga", name: "Malaga", localizedName: { de: "Málaga", es: "Málaga", ar: "ملقة" }, region: "Andalucía", population: 579076, summerHighC: 32, winterLowC: 9, priceLow: 8500, priceHigh: 16500, buildingTypeTip: { es: "Villas de la Costa del Sol con integración domótica integral de climatización invisible zonificada.", en: "Costa del Sol villas integrating concealed VRF ductwork with smart home zoning automation." } },
        ]
    },

    // ==========================================
    // ITALY
    // ==========================================
    {
        slug: "italy",
        code: "IT",
        name: {
            en: "Italy",
            de: "Italien",
            es: "Italia",
            it: "Italia",
            fi: "Italia",
            ar: "إيطاليا",
        },
        defaultLocale: "it",
        currency: { code: "EUR", symbol: "€" },
        primaryTerm: {
            en: "Concealed Ducted Air Conditioning, VRF Systems & Termotecnica Design",
            de: "Verdeckte Kanal-Klimaanlagen & VRF-Klimatechnik",
            es: "Climatización Invisible por Conductos y Sistemas VRF",
            it: "Climatizzazione Canalizzata Invisibile e Sistemi HVAC Multi-Zona VRF",
            fi: "Piilotettu Kanavailmastointi ja VRF-Monivyöhykejärjestelmät",
            ar: "التكييف المخفي (دكت) وأنظمة التكييف المركزي VRF متعددة المناطق",
        },
        grantName: {
            en: "Ecobonus Tax Deduction & Conto Termico 3.0",
            de: "Italienischer Ecobonus & Conto Termico Förderung",
            es: "Deducción Fiscal Ecobonus e Incentivo Conto Termico",
            it: "Detrazione Fiscale Bonus Ristrutturazione / Ecobonus e Conto Termico",
            fi: "Italian Ecobonus- ja Conto Termico -energiatuet",
            ar: "الحوافز الضريبية الإيطالية Ecobonus وبرنامج Conto Termico",
        },
        grantAmount: "fino al 50–65%",
        cities: [
            { slug: "rome", name: "Rome", localizedName: { de: "Rom", es: "Roma", it: "Roma", fi: "Rooma", ar: "روما" }, region: "Lazio", population: 2873000, summerHighC: 32, winterLowC: 4, priceLow: 9000, priceHigh: 17500, buildingTypeTip: { it: "Appartamenti storici e attici con controsoffitti in cartongesso, serrande motorizzate e bocchette a filo muro.", en: "Historic apartments and penthouses fitted with flush plasterboard slot diffusers and no exterior facade clutter." } },
            { slug: "milan", name: "Milan", localizedName: { de: "Mailand", es: "Milán", it: "Milano", fi: "Milano", ar: "ميلانو" }, region: "Lombardia", population: 1396000, summerHighC: 30, winterLowC: 1, priceLow: 9800, priceHigh: 19000, buildingTypeTip: { it: "Ristrutturazioni in Classe A e uffici direzionali con sistemi VRF canalizzati ultra-silenziosi e progettazione DM 37/08.", en: "Class-A residential renovations and corporate offices engineered with ultra-quiet VRF ducted climate systems." } },
            { slug: "naples", name: "Naples", localizedName: { de: "Neapel", es: "Nápoles", it: "Napoli", ar: "نابولي" }, region: "Campania", population: 966000, summerHighC: 31, winterLowC: 6, priceLow: 8500, priceHigh: 16000, buildingTypeTip: { it: "Immobili residenziali e strutture ricettive con controllo termoigrometrico estivo ad alta efficienza.", en: "Coastal residences and hospitality suites engineered for high-efficiency summer cooling and dehumidification." } },
            { slug: "turin", name: "Turin", localizedName: { es: "Turín", it: "Torino", ar: "تورينو" }, region: "Piemonte", population: 870000, summerHighC: 28, winterLowC: 0, priceLow: 9200, priceHigh: 18000, buildingTypeTip: { it: "Clima continentale piemontese ideale per impianti canalizzati in pompa di calore bivalente inverno/estate.", en: "Continental Piedmont homes utilizing reversible concealed ducted heat pumps for both winter heating and summer cooling." } },
        ]
    },

    // ==========================================
    // FINLAND
    // ==========================================
    {
        slug: "finland",
        code: "FI",
        name: {
            en: "Finland",
            de: "Finnland",
            es: "Finlandia",
            it: "Finlandia",
            fi: "Suomi",
            ar: "فنلندا",
        },
        defaultLocale: "fi",
        currency: { code: "EUR", symbol: "€" },
        primaryTerm: {
            en: "Nordic Concealed Ducted Heat Pumps & LVI Ventilation Engineering",
            de: "Nordische Kanal-Wärmepumpen & LVI-Klimatechnik",
            es: "Bombas de Calor por Conductos para Clima Nórdico",
            it: "Pompe di Calore Canalizzate per Clima Nordico",
            fi: "Kanavailmastointi ja Piilotetut Lämpöpumppujärjestelmät",
            ar: "أنظمة التكييف المخفي والمضخات الحرارية للمناخ الاسكندنافي",
        },
        grantName: {
            en: "Kotitalousvähennys Household Tax Deduction & ELY Energy Grants",
            de: "Finnischer Kotitalousvähennys Steuerabzug",
            es: "Deducción Fiscal Finlandesa Kotitalousvähennys",
            it: "Detrazione Fiscale Finlandese Kotitalousvähennys",
            fi: "Kotitalousvähennys ja Energiatehokkuustuet",
            ar: "الإعفاء الضريبي المنزلي الفنلندي Kotitalousvähennys",
        },
        grantAmount: "jopa 2 250 €",
        cities: [
            { slug: "helsinki", name: "Helsinki", localizedName: { it: "Helsinki", ar: "هلسنكي" }, region: "Uusimaa", population: 658864, summerHighC: 22, winterLowC: -8, priceLow: 10500, priceHigh: 20000, buildingTypeTip: { fi: "Modernit kivitalot ja kerrostaloasunnot, joissa yhdistyvät hiljainen kesäviilennys ja tehokas talvilämmitys -25 °C pakkasilla.", en: "Modern apartments and detached homes combining silent summer cooling with sub-zero Nordic heating down to -25°C." } },
            { slug: "espoo", name: "Espoo", localizedName: { ar: "إسبو" }, region: "Uusimaa", population: 297132, summerHighC: 22, winterLowC: -8, priceLow: 10500, priceHigh: 20500, buildingTypeTip: { fi: "energiatehokkaat pientalot ja edustushuvilat huonekohtaisella kanavailmastoinnilla ja LVI-suunnittelulla.", en: "Low-energy detached residences and coastal villas engineered with room-by-room concealed ducted climate control." } },
            { slug: "tampere", name: "Tampere", localizedName: { ar: "تامبيري" }, region: "Pirkanmaa", population: 244223, summerHighC: 22, winterLowC: -10, priceLow: 10000, priceHigh: 19500, buildingTypeTip: { fi: "Sisämaan vaativat talviolosuhteet sekä kesähelteiden huomaamaton viilennys Tukes-sertifioiduilla asentajilla.", en: "Inland properties built for harsh winter frost performance and whisper-quiet summer bedroom cooling." } },
            { slug: "oulu", name: "Oulu", localizedName: { ar: "أولو" }, region: "Pohjois-Pohjanmaa", population: 209551, summerHighC: 20, winterLowC: -13, priceLow: 10000, priceHigh: 19000, buildingTypeTip: { fi: "Pohjoisen ankariin pakkasiin mitoitetut invertterikanavalämpöpumput ja tarkka ilmavirtojen tasapainotus.", en: "Arctic-rated inverter ducted heat pump systems with balanced airflow and high cold-climate SCOP." } },
        ]
    },

    // ==========================================
    // SAUDI ARABIA
    // ==========================================
    {
        slug: "saudi-arabia",
        code: "SA",
        name: {
            en: "Saudi Arabia",
            de: "Saudi-Arabien",
            es: "Arabia Saudita",
            it: "Arabia Saudita",
            fi: "Saudi-Arabia",
            ar: "المملكة العربية السعودية",
        },
        defaultLocale: "ar",
        currency: { code: "SAR", symbol: "ر.س" },
        primaryTerm: {
            en: "High-Ambient T3 Concealed Ducted Air Conditioning & VRF Central HVAC",
            de: "Verdeckte T3-Kanal-Klimaanlagen & Zentrale VRF-Systeme",
            es: "Aire Acondicionado por Conductos T3 y Sistemas Centrales VRF",
            it: "Climatizzazione Canalizzata T3 ad Alta Temperatura e VRF",
            fi: "Korkean Lämpötilan T3-Kanavailmastointi ja VRF-Järjestelmät",
            ar: "أنظمة التكييف المخفي (كونسيلد / دكت) وهندسة التكييف المركزي VRF",
        },
        grantName: {
            en: "Saudi Energy Efficiency Center (SEEC) & SASO High-EER Standards",
            de: "Saudi Energy Efficiency Center (SEEC / SASO) Effizienzstandard",
            es: "Estándares de Eficiencia Energética SEEC y SASO",
            it: "Standard di Efficienza Energetica Sauditi SEEC / SASO",
            fi: "Saudi-Arabian SEEC / SASO -energiatehokkuusstandardit",
            ar: "المركز السعودي لكفاءة الطاقة (ترشيد) ومواصفات الهيئة السعودية SASO",
        },
        grantAmount: "توفير حتى 40% من الكهرباء",
        cities: [
            { slug: "riyadh", name: "Riyadh", localizedName: { de: "Riad", es: "Riad", fi: "Riad", ar: "الرياض" }, region: "Ar Riyad", population: 7676654, summerHighC: 45, winterLowC: 10, priceLow: 18000, priceHigh: 45000, buildingTypeTip: { ar: "فلل وقصور الرياض الحديثة بتصاميم أسقف جبسية مخفية ومجاري هواء (دكت) معزولة وفق مواصفات SMACNA وجريلات خطية أنيقة.", en: "Modern Riyadh villas and commercial towers engineered with SMACNA-standard insulated ductwork, T3 compressors, and linear slot diffusers." } },
            { slug: "jeddah", name: "Jeddah", localizedName: { de: "Dschidda", es: "Yeda", it: "Gedda", ar: "جدة" }, region: "Makkah", population: 4697000, summerHighC: 39, winterLowC: 19, priceLow: 17000, priceHigh: 42000, buildingTypeTip: { ar: "مناخ ساحلي عالي الرطوبة على البحر الأحمر يتطلب تكييف كونسيلد بقدرة إزالة رطوبة عالية وعزل محكم يمنع التكثف.", en: "Red Sea coastal humidity requiring precision latent cooling calculations, anti-condensation grilles, and coated coils." } },
            { slug: "dammam", name: "Dammam", localizedName: { ar: "الدمام" }, region: "Eastern Province", population: 1253000, summerHighC: 44, winterLowC: 11, priceLow: 16500, priceHigh: 40000, buildingTypeTip: { ar: "حرارة المنطقة الشرقية المرتفعة تتطلب ضواغط استوائية T3 معتمدة تتحمل درجات حرارة تتجاوز 50°م بكفاءة عالية.", en: "Eastern Province villas and offices utilizing T3 tropical-rated inverter VRF and concealed ducted systems." } },
            { slug: "khobar", name: "Al Khobar", localizedName: { ar: "الخبر" }, region: "Eastern Province", population: 658000, summerHighC: 44, winterLowC: 12, priceLow: 17000, priceHigh: 42000, buildingTypeTip: { ar: "مجمعات سكنية وأبراج واجهة الخبر البحرية المزودة بأنظمة تكييف مخفي VRF فائقة الهدوء.", en: "Waterfront residential compounds and commercial developments engineered with silent multi-zone VRF ducting." } },
            { slug: "mecca", name: "Mecca", localizedName: { de: "Mekka", es: "La Meca", it: "La Mecca", ar: "مكة المكرمة" }, region: "Makkah", population: 2042000, summerHighC: 43, winterLowC: 20, priceLow: 17000, priceHigh: 42000, buildingTypeTip: { ar: "مشاريع سكنية وفندقية تعتمد على أنظمة التكييف المركزي المخفي عالية الاعتمادية وموفرة للطاقة على مدار العام.", en: "Hospitality and residential developments requiring continuous high-ambient concealed ducted cooling." } },
            { slug: "medina", name: "Medina", localizedName: { ar: "المدينة المنورة" }, region: "Al Madinah", population: 1411000, summerHighC: 42, winterLowC: 12, priceLow: 16000, priceHigh: 38000, buildingTypeTip: { ar: "فلل ومباني سكنية مزودة بأنظمة تكييف دكت مخفي وتحكم ذكي مستقل لكل غرفة.", en: "Residential villas and hotel suites equipped with independent room-by-room smart thermostat zoning." } },
            { slug: "tabuk", name: "Tabuk", localizedName: { ar: "تبوك" }, region: "Tabuk", population: 657000, summerHighC: 38, winterLowC: 4, priceLow: 15500, priceHigh: 37000, buildingTypeTip: { ar: "تباين حراري بين الصيف الحار والشتاء البارد يجعل أنظمة الكونسيلد الحار/بارد الإنفرتر الخيار الهندسي الأمثل.", en: "Northern Saudi climate benefiting from reversible heating and cooling inverter concealed ducted units." } },
            { slug: "buraidah", name: "Buraidah", localizedName: { ar: "بريدة" }, region: "Al Qassim", population: 671000, summerHighC: 44, winterLowC: 7, priceLow: 15500, priceHigh: 36000, buildingTypeTip: { ar: "فلل القصيم الواسعة مع حسابات أحمال حرارية دقيقة وشبكات دكت معزولة حرارياً وصوتياً.", en: "Spacious Qassim residences engineered with thermally and acoustically insulated galvanized duct networks." } },
            { slug: "abha", name: "Abha", localizedName: { ar: "أبها" }, region: "Asir", population: 420000, summerHighC: 30, winterLowC: 6, priceLow: 15000, priceHigh: 35000, buildingTypeTip: { ar: "مرتفعات عسير ذات المناخ المعتدل صيفاً والبارد شتاءً تتطلب تكييفاً مخفياً متوازن التدفئة والتبريد.", en: "Highland residences in Asir utilizing balanced year-round heating and cooling concealed heat pumps." } },
            { slug: "taif", name: "Taif", localizedName: { ar: "الطائف" }, region: "Makkah", population: 688000, summerHighC: 35, winterLowC: 8, priceLow: 15500, priceHigh: 36000, buildingTypeTip: { ar: "فلل ومنتجعات الطائف المصممة بأنظمة تكييف كونسيلد هادئة وتحكم رقمي بالغرف.", en: "Mountain villas and resorts featuring whisper-quiet concealed air handlers and digital zone thermostats." } },
            { slug: "jubail", name: "Jubail", localizedName: { ar: "الجبيل" }, region: "Eastern Province", population: 492000, summerHighC: 43, winterLowC: 10, priceLow: 16500, priceHigh: 39000, buildingTypeTip: { ar: "منشآت سكنية وصناعية ساحلية بمعايير الهيئة الملكية وأجهزة تكييف مقاومة للأملاح والتآكل.", en: "Coastal residential and industrial facilities engineered with corrosion-resistant coils and balanced static pressure." } },
            { slug: "yanbu", name: "Yanbu", localizedName: { ar: "ينبع" }, region: "Al Madinah", population: 331000, summerHighC: 41, winterLowC: 14, priceLow: 16000, priceHigh: 38000, buildingTypeTip: { ar: "مشاريع ينبع الساحلية المصممة وفق أعلى اشتراطات كفاءة الطاقة وعزل مجاري الهواء.", en: "Red Sea residential projects meeting high SEER/EER standards and moisture-sealed duct insulation." } },
        ]
    },

    // ==========================================
    // UNITED ARAB EMIRATES
    // ==========================================
    {
        slug: "united-arab-emirates",
        code: "AE",
        name: {
            en: "United Arab Emirates",
            de: "Vereinigte Arabische Emirate",
            es: "Emiratos Árabes Unidos",
            it: "Emirati Arabi Uniti",
            fi: "Arabiemiirikunnat",
            ar: "الإمارات العربية المتحدة",
        },
        defaultLocale: "ar",
        currency: { code: "AED", symbol: "د.إ" },
        primaryTerm: {
            en: "Concealed Ducted Air Conditioning, VRF Villa Cooling & MEP Engineering",
            de: "Verdeckte Kanal-Klimaanlagen & VRF-Klimatechnik",
            es: "Aire Acondicionado por Conductos Ocultos y Sistemas VRF",
            it: "Climatizzazione Canalizzata Invisibile e Sistemi VRF",
            fi: "Piilotettu Kanavailmastointi ja VRF-Jäähdytysjärjestelmät",
            ar: "أنظمة التكييف المخفي (كونسيلد / دكت) والتكييف المركزي VRF للفلل والأبراج",
        },
        grantName: {
            en: "DEWA Green Building & Abu Dhabi Estidama Pearl Efficiency Standards",
            de: "DEWA Green Building & Estidama Effizienzrichtlinien",
            es: "Normativas de Eficiencia DEWA Green Building y Estidama",
            it: "Standard Edilizia Verde DEWA ed Estidama Pearl",
            fi: "DEWA- ja Estidama-energiatehokkuusmääräykset",
            ar: "معايير المباني الخضراء (ديوا DEWA) ونظام استدامة لكفاءة التبريد",
        },
        grantAmount: "توفير حتى 45% من استهلاك التبريد",
        cities: [
            { slug: "dubai", name: "Dubai", localizedName: { es: "Dubái", ar: "دبي" }, region: "Dubai", population: 3549900, summerHighC: 42, winterLowC: 15, priceLow: 20000, priceHigh: 55000, buildingTypeTip: { ar: "فلل دبي الفاخرة وأبراج السكن الراقي بتكييف كونسيلد VRF مدمج مع أنظمة البيت الذكي وفتحات توزيع خطية مخفية.", en: "Luxury Dubai villas and penthouses integrating smart-home VRF concealed fan coils and architectural linear slot diffusers." } },
            { slug: "abu-dhabi", name: "Abu Dhabi", localizedName: { es: "Abu Dabi", ar: "أبوظبي" }, region: "Abu Dhabi", population: 1540000, summerHighC: 42, winterLowC: 14, priceLow: 19000, priceHigh: 50000, buildingTypeTip: { ar: "فلل جزيرة السعديات وياس المصممة وفق اشتراطات استدامة الصارمة لكفاءة التبريد وجودة الهواء الداخلي.", en: "Saadiyat and Yas Island villas engineered for Estidama Pearl cooling efficiency and filtered fresh-air supply." } },
            { slug: "sharjah", name: "Sharjah", localizedName: { ar: "الشارقة" }, region: "Sharjah", population: 1786000, summerHighC: 41, winterLowC: 13, priceLow: 16000, priceHigh: 38000, buildingTypeTip: { ar: "مشاريع سكنية عائلية مع شبكات دكت معزولة صوتياً وحرارياً لخفض الفاقد الكهربائي والضوضاء.", en: "Family villas and residential towers featuring double-insulated acoustic plenums and high-EER ducted units." } },
            { slug: "al-ain", name: "Al Ain", localizedName: { ar: "العين" }, region: "Abu Dhabi", population: 766000, summerHighC: 44, winterLowC: 12, priceLow: 17500, priceHigh: 42000, buildingTypeTip: { ar: "بيئة صحراوية داخلية جافة تتطلب ضواغط استوائية قوية وفلاتر متطورة لتنقية الهواء من الغبار.", en: "Inland oasis villas requiring high-ambient T3 compressors and high-grade dust filtration." } },
            { slug: "ajman", name: "Ajman", localizedName: { ar: "عجمان" }, region: "Ajman", population: 504000, summerHighC: 41, winterLowC: 14, priceLow: 15500, priceHigh: 36000, buildingTypeTip: { ar: "فلل وشقق سكنية حديثة بأنظمة تكييف مخفي إنفرتر عالية التوفير في استهلاك الكهرباء.", en: "Modern residential villas and apartments utilizing inverter concealed ducted air conditioning." } },
            { slug: "ras-al-khaimah", name: "Ras Al Khaimah", localizedName: { ar: "رأس الخيمة" }, region: "RAK", population: 400000, summerHighC: 41, winterLowC: 13, priceLow: 16000, priceHigh: 38000, buildingTypeTip: { ar: "منتجعات وفلل الواجهات البحرية المصممة بأنظمة تكييف مركزي مقاومة للرطوبة والملوحة.", en: "Waterfront resorts and golf-community villas engineered with marine-protected outdoor VRF condensers." } },
        ]
    },

    // ==========================================
    // QATAR
    // ==========================================
    {
        slug: "qatar",
        code: "QA",
        name: {
            en: "Qatar",
            de: "Katar",
            es: "Catar",
            it: "Qatar",
            fi: "Qatar",
            ar: "قطر",
        },
        defaultLocale: "ar",
        currency: { code: "QAR", symbol: "ر.ق" },
        primaryTerm: {
            en: "Concealed Ducted Air Conditioning, VRF & Chilled-Water FCU Engineering",
            de: "Verdeckte Kanal-Klimaanlagen & VRF-Systeme in Katar",
            es: "Climatización Oculta por Conductos y Sistemas VRF en Catar",
            it: "Climatizzazione Canalizzata Invisibile e VRF in Qatar",
            fi: "Piilotettu Kanavailmastointi ja VRF-Järjestelmät Qatarissa",
            ar: "أنظمة التكييف المخفي (كونسيلد / دكت) والتكييف المركزي VRF للفلل والقصور",
        },
        grantName: {
            en: "Kahramaa Tarsheed & GSAS Green Building Efficiency Standards",
            de: "Kahramaa Tarsheed & GSAS Energieeffizienzstandard",
            es: "Programa Nacional Tarsheed Kahramaa y Estándares GSAS",
            it: "Programma Tarsheed Kahramaa e Standard GSAS",
            fi: "Kahramaa Tarsheed & GSAS -energiatehokkuusstandardit",
            ar: "البرنامج الوطني للترشيد وكفاءة الطاقة (ترشيد كهرماء) ومعايير GSAS",
        },
        grantAmount: "توفير حتى 35% من استهلاك الكهرباء",
        cities: [
            { slug: "doha", name: "Doha", localizedName: { ar: "الدوحة" }, region: "Ad Dawhah", population: 2382000, summerHighC: 43, winterLowC: 14, priceLow: 19000, priceHigh: 48000, buildingTypeTip: { ar: "فلل الدوحة واللؤلؤة المصممة بشبكات دكت صامتة ووحدات تكييف مخفية متوافقة مع التبريد المركزي وVRF.", en: "Doha and Pearl-Qatar villas and residences engineered with acoustic concealed plenums and VRF or district-cooling FCUs." } },
            { slug: "lusail", name: "Lusail", localizedName: { ar: "لوسيل" }, region: "Al Daayen", population: 200000, summerHighC: 43, winterLowC: 14, priceLow: 21000, priceHigh: 52000, buildingTypeTip: { ar: "مشاريع مدينة لوسيل الذكية المتوافقة مع تصنيف GSAS للمباني المستدامة ووحدات مناولة الهواء المخفية.", en: "Smart buildings in Lusail integrating GSAS-compliant concealed fan coil units and automated BMS zoning." } },
            { slug: "al-rayyan", name: "Al Rayyan", localizedName: { ar: "الريان" }, region: "Al Rayyan", population: 605000, summerHighC: 43, winterLowC: 13, priceLow: 18500, priceHigh: 46000, buildingTypeTip: { ar: "فلل عائلية فسيحة تتطلب حسابات أحمال حرارية دقيقة وتوزيع هواء متوازن عبر مجاري هواء معزولة بالكامل.", en: "Large family residences utilizing precision heat-load calculations and balanced multi-zone duct networks." } },
            { slug: "al-wakrah", name: "Al Wakrah", localizedName: { ar: "الوكرة" }, region: "Al Wakrah", population: 300000, summerHighC: 42, winterLowC: 14, priceLow: 18000, priceHigh: 44000, buildingTypeTip: { ar: "منازل ساحلية حديثة مزودة بأنظمة تكييف مخفي مقاومة للرطوبة الساحلية وعالية الكفاءة.", en: "Coastal residential developments equipped with humidity-controlled concealed ducted air conditioning." } },
            { slug: "al-khor", name: "Al Khor", localizedName: { ar: "الخور" }, region: "Al Khor", population: 202000, summerHighC: 42, winterLowC: 13, priceLow: 17500, priceHigh: 42000, buildingTypeTip: { ar: "فلل سكنية تجمع بين العزل الحراري المتقدم والتشغيل الهادئ داخل غرف المعيشة والنوم.", en: "Northern coastal villas engineered for ultra-low bedroom noise and high-ambient cooling reliability." } },
        ]
    },

    // ==========================================
    // MOROCCO (Zero French "gainable" leaks!)
    // ==========================================
    {
        slug: "morocco",
        code: "MA",
        name: {
            en: "Morocco",
            de: "Marokko",
            es: "Marruecos",
            it: "Marocco",
            fi: "Marokko",
            ar: "المغرب",
        },
        defaultLocale: "ar",
        currency: { code: "MAD", symbol: "درهم" },
        primaryTerm: {
            en: "Concealed Ducted Air Conditioning & Reversible VRF Heat Pumps",
            de: "Verdeckte Kanal-Klimaanlagen & VRF-Wärmepumpen",
            es: "Aire Acondicionado por Conductos Ocultos y Sistemas VRF",
            it: "Climatizzazione Canalizzata Invisibile e Pompe di Calore VRF",
            fi: "Piilotettu Kanavailmastointi ja VRF-Lämpöpumput",
            ar: "أنظمة التكييف المخفي (كونسيلد / دكت) والمضخات الحرارية VRF",
        },
        grantName: {
            en: "AMEE Thermal Building Regulation (RTCM) Efficiency Standards",
            de: "AMEE Marokkanische Gebäude-Energieeffizienzstandards (RTCM)",
            es: "Reglamento Térmico de Construcción en Marruecos (AMEE / RTCM)",
            it: "Standard di Efficienza Energetica Edilizia AMEE (RTCM)",
            fi: "Marokon AMEE / RTCM -energiatehokkuusmääräykset",
            ar: "معايير الوكالة المغربية للنجاعة الطاقية (AMEE) وضوابط البناء الحراري",
        },
        grantAmount: "توفير يصل إلى 35% من الطاقة",
        cities: [
            { slug: "casablanca", name: "Casablanca", localizedName: { ar: "الدار البيضاء" }, region: "Casablanca-Settat", population: 3711161, summerHighC: 28, winterLowC: 9, priceLow: 35000, priceHigh: 85000, buildingTypeTip: { ar: "فلل وشقق الدار البيضاء الحديثة المزودة بأنظمة تكييف مخفي (كونسيلد / دكت) مدمجة بالكامل داخل الأسقف المستعارة.", en: "Modern Casablanca villas and corporate offices fitted with concealed ceiling ductwork and room-by-room inverter zoning." } },
            { slug: "rabat", name: "Rabat", localizedName: { ar: "الرباط" }, region: "Rabat-Salé-Kénitra", population: 1932000, summerHighC: 28, winterLowC: 8, priceLow: 35000, priceHigh: 80000, buildingTypeTip: { ar: "فلل السويسي وحي الرياض المصممة بأنظمة تكييف مركزي مخفي صامتة وموفرة للطاقة.", en: "Diplomatic-quarter villas and contemporary apartments engineered with ultra-quiet concealed ducted heat pumps." } },
            { slug: "marrakech", name: "Marrakech", localizedName: { de: "Marrakesch", ar: "مراكش" }, region: "Marrakech-Safi", population: 1027000, summerHighC: 39, winterLowC: 6, priceLow: 38000, priceHigh: 90000, buildingTypeTip: { ar: "حرارة الصيف المرتفعة في مراكش والمنتجعات الفندقية تتطلب تكييف دكت مركزي عالي الكفاءة مع تحكم مستقل بكل غرفة.", en: "Luxury Marrakech villas, riads, and boutique hotels requiring high-ambient concealed VRF cooling and winter heating." } },
            { slug: "tangier", name: "Tangier", localizedName: { de: "Tanger", es: "Tánger", it: "Tangeri", ar: "طنجة" }, region: "Tanger-Tétouan-Al Hoceïma", population: 1065000, summerHighC: 29, winterLowC: 9, priceLow: 33000, priceHigh: 78000, buildingTypeTip: { ar: "مشاريع سكنية وتجارية ساحلية حديثة تجمع بين التبريد وإزالة الرطوبة والتدفئة الشتوية بكفاءة إنفرتر.", en: "Coastal residential and industrial hub developments combining summer dehumidification and reversible winter heating." } },
            { slug: "fes", name: "Fez", localizedName: { de: "Fès", es: "Fez", it: "Fès", ar: "فاس" }, region: "Fès-Meknès", population: 1150000, summerHighC: 36, winterLowC: 5, priceLow: 32000, priceHigh: 75000, buildingTypeTip: { ar: "تفاوت درجات الحرارة بين الصيف الحار والشتاء البارد في فاس يجعل أنظمة التكييف المخفي العكسي الخيار الأمثل.", en: "Continental Moroccan climate with hot summers and crisp winters served by reversible concealed ducted heat pumps." } },
            { slug: "agadir", name: "Agadir", localizedName: { ar: "أكادير" }, region: "Souss-Massa", population: 924000, summerHighC: 30, winterLowC: 10, priceLow: 32000, priceHigh: 76000, buildingTypeTip: { ar: "فلل ومنشآت سياحية ساحلية تعتمد التكييف المخفي الهادئ منخفض الاستهلاك الكهربائي.", en: "Atlantic resort properties and villas utilizing quiet, corrosion-protected concealed ducted HVAC systems." } },
            { slug: "meknes", name: "Meknes", localizedName: { de: "Meknès", es: "Mequinez", ar: "مكناس" }, region: "Fès-Meknès", population: 632000, summerHighC: 36, winterLowC: 5, priceLow: 31000, priceHigh: 72000, buildingTypeTip: { ar: "منازل وفلل عائلية بشبكات مجاري هواء معزولة وتوزيع هواء متوازن عبر فتحات خطية عصرية.", en: "Family villas and commercial buildings engineered with insulated duct networks and linear slot diffusers." } },
        ]
    }
];

export function getMarketCountry(slugOrCode: string): MarketCountry | undefined {
    const s = slugOrCode.toLowerCase();
    return INTERNATIONAL_MARKETS.find(c => c.slug === s || c.code.toLowerCase() === s);
}

export function getMarketCity(countrySlug: string, citySlug: string): { country: MarketCountry; city: MarketCity } | undefined {
    const country = getMarketCountry(countrySlug);
    if (!country) return undefined;
    const city = country.cities.find(c => c.slug === citySlug.toLowerCase());
    if (!city) return undefined;
    return { country, city };
}

/**
 * Natural indexable languages for a Country/City Hub:
 * Strictly the country's official/default locale(s) + English ("en") — eliminating
 * artificial cross-language combinations (e.g. Finnish for Morocco or Arabic for Finland).
 */
export function getMarketIndexableLocales(country: MarketCountry): string[] {
    const set = new Set<string>([country.defaultLocale, "en"]);
    if (country.code === "CH") {
        set.add("it");
    }
    return Array.from(set);
}
