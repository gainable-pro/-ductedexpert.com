import { Prisma, ExpertType } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import { normalizeCountryIso } from "@/components/seo/JsonLd";
import { sortDuctedExpertsByIpGeo } from "./geo-sort";

const SYSTEM_SLUGS = ['gainable-fr', 'redaction-gainable', 'gainable-redaction', 'bureau-etude-gainable'];

function isExcludedSystemOrDpeRecord(expert: { slug?: string | null; expert_type?: string | null }): boolean {
    if (expert.expert_type === 'diagnostics_dpe') return true;
    const slug = (expert.slug || '').toLowerCase();
    if (SYSTEM_SLUGS.includes(slug) || slug.startsWith('diagnostic-immobilier-')) {
        return true;
    }
    return false;
}

const getAllActiveInternationalExpertsCached = unstable_cache(
    async () => {
        const rows = await prisma.expert.findMany({
            where: {
                status: { equals: 'active', mode: 'insensitive' },
                slug: { notIn: SYSTEM_SLUGS },
                expert_type: { in: [ExpertType.cvc_climatisation, ExpertType.bureau_detude] },
            },
            include: {
                technologies: true,
                interventions_clim: true,
                interventions_etude: true,
                batiments: true,
                marques: true,
                photos: {
                    take: 1,
                },
            },
        });
        return rows.filter((e) => !isExcludedSystemOrDpeRecord(e));
    },
    ["ductedexpert-intl-active-experts-v6"],
    { revalidate: 300, tags: ["active-experts"] }
);

export type ExpertFilters = {
    q?: string;
    city?: string;
    country?: string;
    types?: string[];
    technologies?: string[];
    batiments?: string[];
    interventions?: string[];
    verified?: boolean;
    lat?: number;
    lng?: number;
    ipLat?: number;
    ipLng?: number;
    ipCountry?: string;
};

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

export async function getExperts(filters: ExpertFilters) {
    try {
        const where: Prisma.ExpertWhereInput = {
            status: { equals: 'active', mode: 'insensitive' },
            slug: { notIn: SYSTEM_SLUGS },
            expert_type: { in: [ExpertType.cvc_climatisation, ExpertType.bureau_detude] },
            ...(filters.verified ? { is_labeled: true } : {}),
        };

        if (filters.q) {
            where.OR = [
                { nom_entreprise: { contains: filters.q, mode: 'insensitive' } },
                { ville: { contains: filters.q, mode: 'insensitive' } },
                { code_postal: { contains: filters.q } }
            ];
        }

        if (filters.city && (!filters.lat || !filters.lng)) {
            where.AND = [
                ...(where.AND ? (Array.isArray(where.AND) ? where.AND : [where.AND]) : []),
                {
                    OR: [
                        { ville: { contains: filters.city, mode: 'insensitive' } },
                        { national_coverage: true }
                    ]
                }
            ];
        }

        if (filters.country) {
            const wantedIso = normalizeCountryIso(filters.country, 'GB');
            const countryVariantsMap: Record<string, string[]> = {
                FR: ['France', 'FR'],
                DE: ['Germany', 'Allemagne', 'Deutschland', 'DE'],
                ES: ['Spain', 'Espagne', 'España', 'ES'],
                IT: ['Italy', 'Italie', 'Italia', 'IT'],
                MA: ['Morocco', 'Maroc', 'MA'],
                CH: ['Switzerland', 'Suisse', 'Schweiz', 'CH'],
                BE: ['Belgium', 'Belgique', 'BE'],
                FI: ['Finland', 'Finlande', 'Suomi', 'FI'],
                GB: ['United Kingdom', 'UK', 'GB'],
                US: ['United States', 'USA', 'US'],
                CA: ['Canada', 'CA'],
            };
            const variants = countryVariantsMap[wantedIso];
            if (variants) {
                where.AND = [
                    ...(where.AND ? (Array.isArray(where.AND) ? where.AND : [where.AND]) : []),
                    {
                        OR: variants.map((v) => ({
                            pays: v.length === 2
                                ? { equals: v, mode: 'insensitive' as const }
                                : { contains: v, mode: 'insensitive' as const },
                        })),
                    },
                ];
            } else {
                where.pays = { contains: filters.country, mode: 'insensitive' };
            }
        }

        if (filters.types && filters.types.length > 0) {
            const mappedTypes: ExpertType[] = [];
            if (filters.types.includes('societe')) mappedTypes.push(ExpertType.cvc_climatisation);
            if (filters.types.includes('bureau')) mappedTypes.push(ExpertType.bureau_detude);

            if (mappedTypes.length > 0) {
                where.expert_type = { in: mappedTypes };
            }
        }

        if (filters.technologies && filters.technologies.length > 0) {
            where.technologies = {
                some: {
                    value: { in: filters.technologies }
                }
            };
        }

        if (filters.batiments && filters.batiments.length > 0) {
            where.batiments = {
                some: {
                    value: { in: filters.batiments }
                }
            };
        }

        if (filters.interventions && filters.interventions.length > 0) {
            const expandedInterventions = Array.from(new Set([
                ...filters.interventions,
                ...(filters.interventions.some(i => i.toLowerCase().includes("audit"))
                    ? ["Audit Énergétique", "Audit Energétique", "Audits Énergétiques"]
                    : [])
            ]));
            where.OR = [
                ...(where.OR ? (Array.isArray(where.OR) ? where.OR : [where.OR]) : []),
                { interventions_clim: { some: { value: { in: expandedInterventions } } } },
                { interventions_etude: { some: { value: { in: expandedInterventions } } } },
            ];
        }

        const hasCustomQuery = Boolean(
            filters.q ||
            (filters.city && (!filters.lat || !filters.lng)) ||
            (filters.technologies && filters.technologies.length > 0) ||
            (filters.batiments && filters.batiments.length > 0) ||
            (filters.interventions && filters.interventions.length > 0)
        );

        const filterDuctedPool = (pool: any[]) =>
            pool.filter((e) => {
                if (isExcludedSystemOrDpeRecord(e)) return false;
                if (filters.verified && !e.is_labeled) return false;
                if (filters.q) {
                    const qLow = filters.q.toLowerCase();
                    if (
                        !(e.nom_entreprise || "").toLowerCase().includes(qLow) &&
                        !(e.ville || "").toLowerCase().includes(qLow) &&
                        !(e.code_postal || "").includes(filters.q)
                    ) {
                        return false;
                    }
                }
                if (filters.city && (!filters.lat || !filters.lng)) {
                    if (!(e.ville || "").toLowerCase().includes(filters.city.toLowerCase()) && !e.national_coverage) {
                        return false;
                    }
                }
                if (filters.country) {
                    const wantedIso = normalizeCountryIso(filters.country, 'GB');
                    const empIso = normalizeCountryIso(e.pays, 'FR');
                    if (empIso !== wantedIso && !(e.pays || "").toLowerCase().includes(filters.country.toLowerCase())) {
                        return false;
                    }
                }
                if (filters.types && filters.types.length > 0) {
                    const mapped: string[] = [];
                    if (filters.types.includes('societe')) mapped.push(ExpertType.cvc_climatisation);
                    if (filters.types.includes('bureau')) mapped.push(ExpertType.bureau_detude);
                    if (mapped.length > 0 && !mapped.includes(e.expert_type)) return false;
                }
                return true;
            });

        let experts: any[] = [];
        try {
            const fetched = hasCustomQuery
                ? await prisma.expert.findMany({
                      where,
                      include: {
                          technologies: true,
                          interventions_clim: true,
                          interventions_etude: true,
                          batiments: true,
                          marques: true,
                          photos: {
                              take: 1
                          }
                      }
                  })
                : [...(await getAllActiveInternationalExpertsCached())];
            experts = filterDuctedPool(fetched);
        } catch (dbErr) {
            // Never fall back to active-experts-fallback.json (100% French gainable.fr pros)!
            console.warn("DuctedExpert getExperts DB timeout — returning empty international list:", dbErr);
            experts = [];
        }

        const hasSearchCoords = filters.lat !== undefined && filters.lng !== undefined;
        const hasIpCoords = filters.ipLat !== undefined && filters.ipLng !== undefined;

        if (hasSearchCoords) {
            const searchLat = filters.lat!;
            const searchLng = filters.lng!;

            experts = experts.filter(expert => {
                if ((expert as any).national_coverage) return true;
                const expLat = expert.lat || 0;
                const expLng = expert.lng || 0;
                if (expLat === 0 && expLng === 0) return false;
                const distKm = getDistance(searchLat, searchLng, expLat, expLng);
                const radius = expert.intervention_radius || 50;
                return distKm <= radius;
            });

            experts.sort((a, b) => {
                const aLat = a.lat || 0;
                const aLng = a.lng || 0;
                const bLat = b.lat || 0;
                const bLng = b.lng || 0;
                const aHasCoords = aLat !== 0 && aLng !== 0;
                const bHasCoords = bLat !== 0 && bLng !== 0;
                if (!aHasCoords && !bHasCoords) return 0;
                if (!aHasCoords) return 1;
                if (!bHasCoords) return -1;
                return getDistance(searchLat, searchLng, aLat, aLng) - getDistance(searchLat, searchLng, bLat, bLng);
            });
        } else {
            experts = sortDuctedExpertsByIpGeo(experts, {
                ipCountry: filters.ipCountry,
                ipLat: filters.ipLat,
                ipLng: filters.ipLng,
                nearbyRadiusKm: 150,
            });
        }

        return experts.map(expert => ({
            id: expert.id,
            slug: expert.slug,
            name: expert.nom_entreprise,
            city: ((expert as any).adresse_indep && (expert as any).ville_inter) ? (expert as any).ville_inter : expert.ville,
            postalCode: ((expert as any).adresse_indep && (expert as any).cp_inter) ? (expert as any).cp_inter : expert.code_postal,
            streetAddress: ((expert as any).adresse_indep && (expert as any).adresse_inter) ? (expert as any).adresse_inter : expert.adresse,
            country: expert.pays,
            description: expert.description,
            expertTypes: [expert.expert_type],
            interventions: [
                ...expert.interventions_clim.map((i: any) => i.value),
                ...expert.interventions_etude.map((i: any) => i.value),
            ],
            technologies: expert.technologies.map((t: any) => t.value),
            marques: expert.marques.map((m: any) => m.value),
            logoUrl: expert.logo_url || undefined,
            coverPhoto: expert.photos[0]?.photo_url || undefined,
            telephone: expert.telephone,
            lat: expert.lat || 0,
            lng: expert.lng || 0,
            isLabeled: expert.is_labeled
        }));

    } catch (error) {
        console.error("Error getting experts:", error);
        return [];
    }
}
