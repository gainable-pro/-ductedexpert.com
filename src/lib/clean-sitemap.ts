import { prisma, withDbRetry } from '@/lib/prisma';
import { SUPPORTED_LOCALES, LOCALIZED_ROUTES, RouteKey } from '@/lib/i18n';
import { INTERNATIONAL_MARKETS, getMarketIndexableLocales } from '@/data/international-markets';
import { normalizeCountryIso } from '@/components/seo/JsonLd';

const BASE_URL = 'https://www.ductedexpert.com';
const STABLE_LASTMOD = '2026-12-14';
const SYSTEM_EXPERT_SLUGS = ['gainable-fr', 'redaction-gainable', 'bureau-etude-gainable'];

export async function generateCleanSitemapXml(): Promise<string> {
    const entries: string[] = [];

    // 1. Core localized static pages across all 6 languages (54 URLs)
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
            const priority =
                key === 'home'
                    ? '1.0'
                    : key === 'airConditioning' || key === 'findInstaller' || key === 'engineeringOffice'
                      ? '0.9'
                      : key === 'termsOfUse' || key === 'termsOfSale'
                        ? '0.5'
                        : '0.8';
            entries.push(
                `  <url>\n    <loc>${BASE_URL}/${loc}${slug}</loc>\n    <lastmod>${STABLE_LASTMOD}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`
            );
        }
    }

    // 2. International Country Hub pages restricted to each country's natural language(s) + English (22 clean URLs)
    for (const country of INTERNATIONAL_MARKETS) {
        for (const loc of getMarketIndexableLocales(country)) {
            entries.push(
                `  <url>\n    <loc>${BASE_URL}/${loc}/hvac/${country.slug}</loc>\n    <lastmod>${STABLE_LASTMOD}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>`
            );
        }
    }

    // 3. Strictly verified NON-FR international experts + ONLY cities with >= 1 verified local pro (Quality Gate)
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
                    ville: true,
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
            const iso = normalizeCountryIso(exp.pays, 'GB');
            const market = INTERNATIONAL_MARKETS.find((m) => m.code === iso);
            const loc = market?.defaultLocale || 'en';
            const lastmod = exp.created_at
                ? new Date(exp.created_at).toISOString().slice(0, 10)
                : STABLE_LASTMOD;
            entries.push(
                `  <url>\n    <loc>${BASE_URL}/${loc}/pro/${exp.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.80</priority>\n  </url>`
            );
        }

        // Only include city pages where at least 1 active international pro exists in that country & city
        if (intlExperts.length > 0) {
            for (const country of INTERNATIONAL_MARKETS) {
                const prosInCountry = intlExperts.filter(
                    (e) => normalizeCountryIso(e.pays, 'FR') === country.code
                );
                if (prosInCountry.length === 0) continue;

                for (const city of country.cities) {
                    const hasCityPro = prosInCountry.some((e) =>
                        (e.ville || '').toLowerCase().includes(city.name.toLowerCase())
                    );
                    if (!hasCityPro) continue;

                    for (const loc of getMarketIndexableLocales(country)) {
                        entries.push(
                            `  <url>\n    <loc>${BASE_URL}/${loc}/hvac/${country.slug}/${city.slug}</loc>\n    <lastmod>${STABLE_LASTMOD}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.80</priority>\n  </url>`
                        );
                    }
                }
            }
        }
    } catch (err) {
        // Resilient fallback: static + Country Hub URLs remain 100% valid even if DB is temporarily unreachable
        console.warn('Sitemap DB check warning (serving clean core + country hubs):', err);
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`;
}
