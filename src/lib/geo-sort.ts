import { normalizeCountryIso } from "@/components/seo/JsonLd";

export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

export function shuffleArray<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
    }
    return copy;
}

export interface DuctedGeoSortOptions {
    ipCountry?: string | null;
    ipLat?: number;
    ipLng?: number;
    nearbyRadiusKm?: number;
}

/**
 * 3-Tier Geo-IP Sorting for DuctedExpert.com:
 *  1. Nearby visitor's IP (<= 150 km in visitor's country), closest first (15 km bands + random tie-break)
 *  2. Remaining companies in visitor's country, shuffled randomly
 *  3. Other international companies (ES, IT, DE, MA...) shuffled randomly, followed by FR network pros
 */
export function sortDuctedExpertsByIpGeo<
    T extends {
        country?: string | null;
        pays?: string | null;
        lat?: number | null;
        lng?: number | null;
    }
>(pool: T[], opts: DuctedGeoSortOptions = {}): T[] {
    if (!pool || pool.length <= 1) return pool || [];

    const reqIso = opts.ipCountry ? normalizeCountryIso(opts.ipCountry, "GB") : "";
    const hasSameCountry = reqIso
        ? pool.some((e) => normalizeCountryIso(e.country ?? e.pays, "FR") === reqIso)
        : false;

    const hasIpCoords =
        typeof opts.ipLat === "number" &&
        typeof opts.ipLng === "number" &&
        Number.isFinite(opts.ipLat) &&
        Number.isFinite(opts.ipLng) &&
        !(opts.ipLat === 0 && opts.ipLng === 0);

    const radius = opts.nearbyRadiusKm ?? 150;

    const tier1Nearby: Array<{ item: T; distKm: number; jitter: number }> = [];
    const tier2SameCountry: T[] = [];
    const tier3FrancePriority: T[] = [];
    const tier4OtherIntl: T[] = [];

    for (const item of pool) {
        const iso = normalizeCountryIso(item.country ?? item.pays, "FR");
        const eLat = typeof item.lat === "number" ? item.lat : 0;
        const eLng = typeof item.lng === "number" ? item.lng : 0;
        const hasCoords = Number.isFinite(eLat) && Number.isFinite(eLng) && !(eLat === 0 && eLng === 0);

        if (hasIpCoords && hasCoords) {
            const distKm = haversineDistanceKm(opts.ipLat!, opts.ipLng!, eLat, eLng);
            if (distKm <= radius && (!hasSameCountry || iso === reqIso)) {
                tier1Nearby.push({ item, distKm, jitter: Math.random() });
                continue;
            }
        }

        if (hasSameCountry && iso === reqIso) {
            tier2SameCountry.push(item);
        } else if (iso === "FR") {
            tier3FrancePriority.push(item);
        } else {
            tier4OtherIntl.push(item);
        }
    }

    tier1Nearby.sort((a, b) => {
        const bandA = Math.floor(a.distKm / 15);
        const bandB = Math.floor(b.distKm / 15);
        if (bandA !== bandB) return bandA - bandB;
        return a.jitter - b.jitter;
    });

    return [
        ...tier1Nearby.map((x) => x.item),
        ...shuffleArray(tier2SameCountry),
        ...shuffleArray(tier3FrancePriority),
        ...shuffleArray(tier4OtherIntl),
    ];
}
