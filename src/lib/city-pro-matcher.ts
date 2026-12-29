import { unstable_cache } from "next/cache";
import { prisma, withDbRetry } from "@/lib/prisma";
import { normalizeCountryIso } from "@/components/seo/JsonLd";

const SYSTEM_SLUGS = ["gainable-fr", "redaction-gainable", "gainable-redaction", "bureau-etude-gainable"];

// Exact GPS coordinates [lat, lng] and localized/native aliases for all 93 international cities
export const INTL_MARKET_CITY_GEO: Record<
    string,
    { coords: [number, number]; aliases: string[] }
> = {
    // United Kingdom (15)
    "GB:london": { coords: [51.5074, -0.1278], aliases: ["london", "greater london"] },
    "GB:birmingham": { coords: [52.4862, -1.8904], aliases: ["birmingham", "solihull"] },
    "GB:manchester": { coords: [53.4808, -2.2426], aliases: ["manchester", "salford"] },
    "GB:leeds": { coords: [53.8008, -1.5491], aliases: ["leeds", "bradford"] },
    "GB:glasgow": { coords: [55.8642, -4.2518], aliases: ["glasgow"] },
    "GB:liverpool": { coords: [53.4084, -2.9916], aliases: ["liverpool", "wirral"] },
    "GB:bristol": { coords: [51.4545, -2.5879], aliases: ["bristol", "bath"] },
    "GB:edinburgh": { coords: [55.9533, -3.1883], aliases: ["edinburgh"] },
    "GB:newcastle": { coords: [54.9783, -1.6178], aliases: ["newcastle", "newcastle upon tyne", "gateshead"] },
    "GB:sheffield": { coords: [53.3811, -1.4701], aliases: ["sheffield", "rotherham"] },
    "GB:belfast": { coords: [54.5973, -5.9301], aliases: ["belfast"] },
    "GB:nottingham": { coords: [52.9548, -1.1581], aliases: ["nottingham", "derby"] },
    "GB:southampton": { coords: [50.9097, -1.4044], aliases: ["southampton", "portsmouth"] },
    "GB:cambridge": { coords: [52.2053, 0.1218], aliases: ["cambridge"] },
    "GB:oxford": { coords: [51.7520, -1.2577], aliases: ["oxford"] },

    // United States (15)
    "US:new-york": { coords: [40.7128, -74.0060], aliases: ["new york", "nyc", "brooklyn", "queens", "manhattan", "bronx"] },
    "US:los-angeles": { coords: [34.0522, -118.2437], aliases: ["los angeles", "pasadena", "glendale", "santa monica", "long beach"] },
    "US:houston": { coords: [29.7604, -95.3698], aliases: ["houston", "katy", "sugar land", "the woodlands"] },
    "US:chicago": { coords: [41.8781, -87.6298], aliases: ["chicago", "evanston", "oak park", "naperville"] },
    "US:phoenix": { coords: [33.4484, -112.0740], aliases: ["phoenix", "scottsdale", "mesa", "tempe", "chandler", "glendale"] },
    "US:dallas": { coords: [32.7767, -96.7970], aliases: ["dallas", "fort worth", "plano", "irving", "frisco", "arlington"] },
    "US:miami": { coords: [25.7617, -80.1918], aliases: ["miami", "miami beach", "coral gables", "hialeah", "fort lauderdale"] },
    "US:austin": { coords: [30.2672, -97.7431], aliases: ["austin", "round rock", "cedar park"] },
    "US:atlanta": { coords: [33.7490, -84.3880], aliases: ["atlanta", "marietta", "alpharetta", "decatur"] },
    "US:san-diego": { coords: [32.7157, -117.1611], aliases: ["san diego", "la jolla", "chula vista", "carlsbad"] },
    "US:san-francisco": { coords: [37.7749, -122.4194], aliases: ["san francisco", "oakland", "berkeley", "san mateo", "daly city"] },
    "US:seattle": { coords: [47.6062, -122.3321], aliases: ["seattle", "bellevue", "redmond", "kirkland", "tacoma"] },
    "US:las-vegas": { coords: [36.1699, -115.1398], aliases: ["las vegas", "henderson", "north las vegas", "summerlin"] },
    "US:denver": { coords: [39.7392, -104.9903], aliases: ["denver", "aurora", "lakewood", "boulder"] },
    "US:tampa": { coords: [27.9506, -82.4572], aliases: ["tampa", "st. petersburg", "saint petersburg", "clearwater"] },

    // Canada (8)
    "CA:montreal": { coords: [45.5017, -73.5673], aliases: ["montreal", "lachine", "lasalle", "saint-laurent", "longueuil", "saint-hubert", "brossard"] },
    "CA:quebec-city": { coords: [46.8139, -71.2080], aliases: ["quebec", "quebec city", "levis", "saint-jean-chrysostome", "sainte-foy"] },
    "CA:laval": { coords: [45.6066, -73.7124], aliases: ["laval", "terrebonne", "mascouche", "repentigny", "blainville", "mirabel"] },
    "CA:toronto": { coords: [43.6532, -79.3832], aliases: ["toronto", "mississauga", "brampton", "vaughan", "markham", "milton", "oakville"] },
    "CA:ottawa": { coords: [45.4215, -75.6972], aliases: ["ottawa", "gatineau", "kanata", "nepean"] },
    "CA:vancouver": { coords: [49.2827, -123.1207], aliases: ["vancouver", "surrey", "burnaby", "richmond", "north vancouver", "coquitlam"] },
    "CA:calgary": { coords: [51.0447, -114.0719], aliases: ["calgary", "airdrie"] },
    "CA:edmonton": { coords: [53.5461, -113.4938], aliases: ["edmonton", "sherwood park", "st. albert"] },

    // Germany (7)
    "DE:berlin": { coords: [52.5200, 13.4050], aliases: ["berlin", "potsdam"] },
    "DE:munich": { coords: [48.1351, 11.5820], aliases: ["munich", "munchen", "muenchen"] },
    "DE:hamburg": { coords: [53.5511, 9.9937], aliases: ["hamburg"] },
    "DE:cologne": { coords: [50.9375, 6.9603], aliases: ["cologne", "koln", "koeln", "leverkusen", "bonn"] },
    "DE:frankfurt": { coords: [50.1109, 8.6821], aliases: ["frankfurt", "frankfurt am main", "offenbach", "mainz", "wiesbaden", "darmstadt"] },
    "DE:stuttgart": { coords: [48.7758, 9.1829], aliases: ["stuttgart", "esslingen", "ludwigsburg", "heilbronn"] },
    "DE:dusseldorf": { coords: [51.2277, 6.7735], aliases: ["dusseldorf", "duesseldorf", "neuss", "duisburg", "oberhausen", "remscheid", "wuppertal", "essen", "bochum"] },

    // Switzerland (5)
    "CH:zurich": { coords: [47.3769, 8.5417], aliases: ["zurich", "zuerich", "winterthur"] },
    "CH:geneva": { coords: [46.2044, 6.1432], aliases: ["geneva", "geneve", "genf", "carouge"] },
    "CH:basel": { coords: [47.5596, 7.5886], aliases: ["basel", "bale"] },
    "CH:lausanne": { coords: [46.5197, 6.6323], aliases: ["lausanne", "pully", "renens"] },
    "CH:bern": { coords: [46.9480, 7.4474], aliases: ["bern", "berne"] },

    // Spain (5)
    "ES:madrid": { coords: [40.4168, -3.7038], aliases: ["madrid", "alcobendas", "getafe", "leganes", "alcorcon", "mostoles", "pozuelo"] },
    "ES:barcelona": { coords: [41.3874, 2.1686], aliases: ["barcelona", "hospitalet", "badalona", "sabadell", "terrassa"] },
    "ES:valencia": { coords: [39.4699, -0.3763], aliases: ["valencia", "paterna", "torrent"] },
    "ES:seville": { coords: [37.3891, -5.9845], aliases: ["seville", "sevilla", "dos hermanas"] },
    "ES:malaga": { coords: [36.7213, -4.4214], aliases: ["malaga", "marbella", "torremolinos", "fuengirola", "benalmadena"] },

    // Italy (4)
    "IT:rome": { coords: [41.9028, 12.4964], aliases: ["rome", "roma"] },
    "IT:milan": { coords: [45.4642, 9.1900], aliases: ["milan", "milano", "monza", "sesia", "vigevano", "bergamo"] },
    "IT:naples": { coords: [40.8518, 14.2681], aliases: ["naples", "napoli", "salerno", "angri", "caserta"] },
    "IT:turin": { coords: [45.0703, 7.6869], aliases: ["turin", "torino", "moncalieri", "collegno"] },

    // Finland (4)
    "FI:helsinki": { coords: [60.1699, 24.9384], aliases: ["helsinki", "helsingfors", "vantaa", "porvoo"] },
    "FI:espoo": { coords: [60.2055, 24.6559], aliases: ["espoo", "esbo", "kauniainen", "kirkkonummi"] },
    "FI:tampere": { coords: [61.4978, 23.7610], aliases: ["tampere", "pirkkala", "ylojarvi", "nokia"] },
    "FI:oulu": { coords: [65.0121, 25.4651], aliases: ["oulu", "haukipudas", "kempele"] },

    // Saudi Arabia (12)
    "SA:riyadh": { coords: [24.7136, 46.6753], aliases: ["riyadh", "ar riyad", "الرياض"] },
    "SA:jeddah": { coords: [21.4858, 39.1925], aliases: ["jeddah", "jiddah", "جدة"] },
    "SA:dammam": { coords: [26.4207, 50.0888], aliases: ["dammam", "ad dammam", "الدمام", "qatif", "al qatif"] },
    "SA:khobar": { coords: [26.2172, 50.1971], aliases: ["khobar", "al khobar", "الخبر", "dhahran"] },
    "SA:mecca": { coords: [21.3891, 39.8579], aliases: ["mecca", "makkah", "makkah al mukarramah", "مكة"] },
    "SA:medina": { coords: [24.5247, 39.5692], aliases: ["medina", "madinah", "al madinah", "al madinah al munawwarah", "المدينة"] },
    "SA:tabuk": { coords: [28.3838, 36.5550], aliases: ["tabuk", "تبوك"] },
    "SA:buraidah": { coords: [26.3260, 43.9750], aliases: ["buraidah", "buraydah", "بريدة", "unaizah", "qassim"] },
    "SA:abha": { coords: [18.2164, 42.5053], aliases: ["abha", "أبها", "khamis mushait"] },
    "SA:taif": { coords: [21.2703, 40.4158], aliases: ["taif", "at taif", "الطائف"] },
    "SA:jubail": { coords: [27.0046, 49.6583], aliases: ["jubail", "al jubail", "الجبيل"] },
    "SA:yanbu": { coords: [24.0895, 38.0618], aliases: ["yanbu", "ينبع"] },

    // United Arab Emirates (6)
    "AE:dubai": { coords: [25.2048, 55.2708], aliases: ["dubai", "دبي", "deira", "bur dubai", "jumeirah", "al barsha"] },
    "AE:abu-dhabi": { coords: [24.4539, 54.3773], aliases: ["abu dhabi", "أبوظبي", "musaffah", "mafraq", "khalifa city"] },
    "AE:sharjah": { coords: [25.3463, 55.4209], aliases: ["sharjah", "الشارقة"] },
    "AE:al-ain": { coords: [24.1302, 55.8023], aliases: ["al ain", "العين"] },
    "AE:ajman": { coords: [25.4052, 55.5136], aliases: ["ajman", "عجمان"] },
    "AE:ras-al-khaimah": { coords: [25.7895, 55.9432], aliases: ["ras al khaimah", "rak", "رأس الخيمة"] },

    // Qatar (5)
    "QA:doha": { coords: [25.2854, 51.5310], aliases: ["doha", "الدوحة", "west bay"] },
    "QA:lusail": { coords: [25.4209, 51.5269], aliases: ["lusail", "لوسيل", "umm salal"] },
    "QA:al-rayyan": { coords: [25.2919, 51.4244], aliases: ["al rayyan", "al-rayyan", "rayyan", "الريان"] },
    "QA:al-wakrah": { coords: [25.1715, 51.6034], aliases: ["al wakrah", "wakrah", "al wukair", "birkat al awamer", "الوكرة"] },
    "QA:al-khor": { coords: [25.6804, 51.4969], aliases: ["al khor", "الخور"] },

    // Morocco (7)
    "MA:casablanca": { coords: [33.5731, -7.5898], aliases: ["casablanca", "mohammedia", "bouskoura", "dar bouazza", "الدار البيضاء"] },
    "MA:rabat": { coords: [34.0209, -6.8416], aliases: ["rabat", "sale", "temara", "الرباط"] },
    "MA:marrakech": { coords: [31.6295, -7.9811], aliases: ["marrakech", "marrakesh", "مراكش"] },
    "MA:tangier": { coords: [35.7595, -5.8340], aliases: ["tangier", "tanger", "tetouan", "طنجة"] },
    "MA:fes": { coords: [34.0181, -5.0078], aliases: ["fes", "fez", "فاس"] },
    "MA:agadir": { coords: [30.4278, -9.5981], aliases: ["agadir", "inezgane", "taghazout", "أكادير"] },
    "MA:meknes": { coords: [33.8935, -5.5547], aliases: ["meknes", "مكناس"] },
};

function normalizeCityToken(val?: string | null): string {
    return (val || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function haversineKm(a: [number, number], b: [number, number]): number {
    const R = 6371;
    const dLat = ((b[0] - a[0]) * Math.PI) / 180;
    const dLon = ((b[1] - a[1]) * Math.PI) / 180;
    const sinLat = Math.sin(dLat / 2);
    const sinLon = Math.sin(dLon / 2);
    const h =
        sinLat * sinLat +
        Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * sinLon * sinLon;
    return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export interface DuctedMatchedPro {
    id: string;
    slug: string;
    nom_entreprise: string;
    description: string;
    ville: string | null;
    code_postal: string | null;
    adresse: string | null;
    pays: string | null;
    lat: number | null;
    lng: number | null;
    telephone: string | null;
    logo_url: string | null;
    is_labeled: boolean;
    expert_type: string;
    created_at: Date | string;
    photos: { photo_url: string }[];
    technologies: { value: string }[];
    marques: { value: string }[];
    certifications: { value: string }[];
}

const getCachedInternationalProsPool = unstable_cache(
    async (): Promise<DuctedMatchedPro[]> => {
        const rows = await withDbRetry(() =>
            prisma.expert.findMany({
                where: {
                    status: "active",
                    slug: { notIn: SYSTEM_SLUGS },
                },
                orderBy: [{ is_labeled: "desc" }, { created_at: "desc" }],
                select: {
                    id: true,
                    slug: true,
                    nom_entreprise: true,
                    description: true,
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
                    created_at: true,
                    photos: { take: 1, select: { photo_url: true } },
                    technologies: { take: 5, select: { value: true } },
                    marques: { take: 5, select: { value: true } },
                    certifications: { take: 4, select: { value: true } },
                },
            })
        );

        return rows.filter((p) => {
            if (p.expert_type === "diagnostics_dpe") return false;
            if (p.slug.startsWith("diagnostic-immobilier-")) return false;
            const iso = normalizeCountryIso(p.pays, "FR");
            return iso !== "FR";
        }) as unknown as DuctedMatchedPro[];
    },
    ["ducted-intl-pros-pool-v3"],
    { revalidate: 1800 }
);

/**
 * Returns ALL active verified HVAC/MEP companies in a country (no 12-item cap)
 * so every active international company profile gets direct crawlable internal links on its Country Hub.
 */
export async function getVerifiedCountryPros(countryCode: string): Promise<DuctedMatchedPro[]> {
    try {
        const targetIso = countryCode.toUpperCase();
        const pool = await getCachedInternationalProsPool();
        return pool.filter((p) => normalizeCountryIso(p.pays, "FR") === targetIso);
    } catch {
        return [];
    }
}

/**
 * Matches active same-country HVAC/MEP companies for a specific city using:
 *  1) Accent-insensitive city name + native aliases (distance = 0 km),
 *  2) 85 km Haversine metropolitan proximity within the same country.
 */
export async function getVerifiedCityPros(
    countryCode: string,
    citySlug: string,
    cityNameEn: string,
    localizedNames?: Record<string, string>,
    limit: number = 12
): Promise<DuctedMatchedPro[]> {
    try {
        const targetIso = countryCode.toUpperCase();
        const geoEntry = INTL_MARKET_CITY_GEO[`${targetIso}:${citySlug.toLowerCase()}`];
        const aliasTokens = new Set<string>([
            normalizeCityToken(cityNameEn),
            normalizeCityToken(citySlug.replace(/-/g, " ")),
            ...(geoEntry ? geoEntry.aliases.map(normalizeCityToken) : []),
            ...(localizedNames ? Object.values(localizedNames).map(normalizeCityToken) : []),
        ]);
        aliasTokens.delete("");

        const countryPool = await getVerifiedCountryPros(targetIso);
        const scored: Array<{ pro: DuctedMatchedPro; dist: number }> = [];

        for (const pro of countryPool) {
            const proCityNorm = normalizeCityToken(pro.ville);

            let matchedByName = false;
            if (proCityNorm) {
                for (const alias of aliasTokens) {
                    if (
                        proCityNorm === alias ||
                        proCityNorm.includes(alias) ||
                        (alias.length >= 4 && alias.includes(proCityNorm) && proCityNorm.length >= 4)
                    ) {
                        matchedByName = true;
                        break;
                    }
                }
            }

            if (matchedByName) {
                scored.push({ pro, dist: proCityNorm === normalizeCityToken(cityNameEn) ? 0 : 3 });
                continue;
            }

            if (
                geoEntry?.coords &&
                typeof pro.lat === "number" &&
                typeof pro.lng === "number" &&
                (pro.lat !== 0 || pro.lng !== 0)
            ) {
                const dist = haversineKm(geoEntry.coords, [pro.lat, pro.lng]);
                if (dist <= 85) {
                    scored.push({ pro, dist });
                }
            }
        }

        scored.sort((a, b) => {
            if (Math.abs(a.dist - b.dist) > 5) return a.dist - b.dist;
            if (a.pro.is_labeled !== b.pro.is_labeled) return a.pro.is_labeled ? -1 : 1;
            return a.dist - b.dist;
        });

        return scored.slice(0, limit).map((s) => s.pro);
    } catch {
        return [];
    }
}
