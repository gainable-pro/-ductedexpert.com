import { prisma, withDbRetry } from '@/lib/prisma';
import { SUPPORTED_LOCALES, LOCALIZED_ROUTES, RouteKey } from '@/lib/i18n';
import { INTERNATIONAL_MARKETS, getMarketIndexableLocales } from '@/data/international-markets';
import { normalizeCountryIso, resolveProNativeLocale } from '@/components/seo/JsonLd';
import { getVerifiedCityPros, getVerifiedCountryPros, DuctedMatchedPro } from '@/lib/city-pro-matcher';

const BASE_URL = 'https://www.ductedexpert.com';
const SYSTEM_EXPERT_SLUGS = ['gainable-fr', 'redaction-gainable', 'gainable-redaction', 'bureau-etude-gainable'];

// Genuine content revision dates per static section (avoids uniform synthetic lastmod across entire sitemap)
const STATIC_ROUTE_LASTMOD: Record<RouteKey, string> = {
    home: '2026-12-29',
    airConditioning: '2026-12-23',
    engineeringOffice: '2026-12-22',
    verifiedExpert: '2026-12-18',
    whyDuctedExpert: '2026-12-18',
    findInstaller: '2026-12-29',
    contact: '2026-12-15',
    termsOfUse: '2026-11-20',
    termsOfSale: '2026-11-20',
    legalNotice: '2026-11-20',
    privacyPolicy: '2026-11-20',
    cookiesPolicy: '2026-11-20',
};

function latestIsoDateFromPros(pros: DuctedMatchedPro[], fallbackDate: string): string {
    let latestMs = new Date(fallbackDate).getTime();
    for (const p of pros) {
        if (p.created_at) {
            const ms = new Date(p.created_at).getTime();
            if (!Number.isNaN(ms) && ms > latestMs) {
                latestMs = ms;
            }
        }
    }
    return new Date(latestMs).toISOString().slice(0, 10);
}

export async function generateCleanSitemapXml(): Promise<string> {
    const entries: string[] = [];
    const seenLocs = new Set<string>();

    const pushUrl = (loc: string, lastmod: string) => {
        if (seenLocs.has(loc)) return;
        seenLocs.add(loc);
        entries.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
    };

    // 1. Core localized static pages across all 6 languages
    const indexableKeys: RouteKey[] = [
        'home',
        'airConditioning',
        'engineeringOffice',
        'verifiedExpert',
        'whyDuctedExpert',
        'findInstaller',
        'contact',
        'termsOfUse',
        'termsOfSale',
    ];

    for (const loc of SUPPORTED_LOCALES) {
        for (const key of indexableKeys) {
            const slug = LOCALIZED_ROUTES[key][loc] || '';
            const lastmod = STATIC_ROUTE_LASTMOD[key] || '2026-12-23';
            pushUrl(`${BASE_URL}/${loc}${slug}`, lastmod);
        }
    }

    // 2. International Country Hub pages + Cities ONLY where >= 1 verified local contractor exists
    for (const country of INTERNATIONAL_MARKETS) {
        const countryPros = await getVerifiedCountryPros(country.code);
        if (countryPros.length === 0) {
            // Skip 0-artisan countries (aligned with robots: noindex in CountryHvacHubPage)
            continue;
        }

        const allowedLocales = getMarketIndexableLocales(country);
        const countryLastmod = latestIsoDateFromPros(countryPros, '2026-12-23');

        for (const loc of allowedLocales) {
            pushUrl(`${BASE_URL}/${loc}/hvac/${country.slug}`, countryLastmod);
        }

        for (const city of country.cities) {
            const cityPros = await getVerifiedCityPros(
                country.code,
                city.slug,
                city.name,
                city.localizedName,
                12
            );
            if (cityPros.length === 0) {
                // Skip 0-artisan cities (e.g. London, New York, Lausanne until a verified contractor joins)
                continue;
            }
            const cityLastmod = latestIsoDateFromPros(cityPros, '2026-12-23');
            for (const loc of allowedLocales) {
                pushUrl(`${BASE_URL}/${loc}/hvac/${country.slug}/${city.slug}`, cityLastmod);
            }
        }
    }

    // 3. Strictly verified NON-FR international experts in their canonical native locale
    try {
        const rawExperts = await withDbRetry(() =>
            prisma.expert.findMany({
                where: {
                    status: 'active',
                    slug: { notIn: SYSTEM_EXPERT_SLUGS },
                },
                select: {
                    slug: true,
                    pays: true,
                    expert_type: true,
                    created_at: true,
                },
            })
        );

        const intlExperts = rawExperts.filter((e) => {
            if (e.expert_type === 'diagnostics_dpe') return false;
            if (
                e.slug.startsWith('climatisation-pompe-a-chaleur-') ||
                e.slug.startsWith('bureau-etude-thermique-') ||
                e.slug.startsWith('diagnostic-immobilier-')
            ) {
                return false;
            }
            const iso = normalizeCountryIso(e.pays, 'FR');
            return iso !== 'FR';
        });

        for (const exp of intlExperts) {
            const loc = resolveProNativeLocale(exp.pays);
            const lastmod = exp.created_at
                ? new Date(exp.created_at).toISOString().slice(0, 10)
                : '2026-12-18';
            pushUrl(`${BASE_URL}/${loc}/pro/${exp.slug}`, lastmod);
        }
    } catch (err) {
        console.warn('Sitemap DB check warning (serving clean core + active hubs):', err);
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`;
}
