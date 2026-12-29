import { NextResponse } from 'next/server';
import { prisma, withDbRetry } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * PHASE-2 ISOLATED 410 CLEANUP SITEMAP (SAFEGUARD #1):
 * - NEVER referenced in robots.txt and NEVER referenced in the main /sitemap.xml.
 * - Lists ONLY the purged 410 legacy robot URLs (SYSTEM_EXPERT_SLUGS) in 10,000-URL chunks
 *   so it can be submitted manually in Google Search Console in a second phase (after Googlebot
 *   has recrawled the clean /sitemap.xml of real verified contractors) to flush the 63.5k zombie URLs.
 */
const BASE_URL = 'https://www.ductedexpert.com';
const PURGE_LASTMOD = '2026-12-29';
const CHUNK_SIZE = 10000;
const PURGE_PREFIXES = ['', '/ar', '/en'];
const SYSTEM_ROBOT_SLUGS = [
    'gainable-fr',
    'redaction-gainable',
    'gainable-redaction',
    'bureau-etude-gainable',
];

function escapeXml(val: string): string {
    return val
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: idStr } = await params;
    const id = Number(idStr);

    if (Number.isNaN(id) || id < 0) {
        return new NextResponse('Not found', { status: 404 });
    }

    try {
        const totalRobotArticles = await withDbRetry(() =>
            prisma.article.count({
                where: {
                    expert: { slug: { in: SYSTEM_ROBOT_SLUGS } },
                },
            })
        );

        const chunksPerPrefix = Math.max(1, Math.ceil(totalRobotArticles / CHUNK_SIZE));
        const totalChunks = chunksPerPrefix * PURGE_PREFIXES.length;

        if (id === 0) {
            const sitemaps: string[] = [];
            for (let i = 1; i <= totalChunks; i++) {
                sitemaps.push(
                    `  <sitemap><loc>${BASE_URL}/sitemap-purge/${i}.xml</loc><lastmod>${PURGE_LASTMOD}</lastmod></sitemap>`
                );
            }
            const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemaps.join('\n')}\n</sitemapindex>`;
            return new NextResponse(indexXml, {
                status: 200,
                headers: {
                    'Content-Type': 'application/xml; charset=utf-8',
                    'X-Robots-Tag': 'noindex',
                    'Cache-Control': 'public, max-age=3600, s-maxage=3600',
                },
            });
        }

        if (id > totalChunks) {
            return new NextResponse('Not found', { status: 404 });
        }

        const zeroBased = id - 1;
        const prefixIdx = Math.floor(zeroBased / chunksPerPrefix);
        const chunkIdx = zeroBased % chunksPerPrefix;
        const urlPrefix = PURGE_PREFIXES[prefixIdx] ?? '';

        const rows = await withDbRetry(() =>
            prisma.article.findMany({
                where: {
                    expert: { slug: { in: SYSTEM_ROBOT_SLUGS } },
                },
                orderBy: { id: 'asc' },
                skip: chunkIdx * CHUNK_SIZE,
                take: CHUNK_SIZE,
                select: {
                    slug: true,
                    expert: { select: { slug: true } },
                },
            })
        );

        const urls = rows
            .filter((r) => r.expert?.slug && SYSTEM_ROBOT_SLUGS.includes(r.expert.slug))
            .map((r) => {
                const loc = `${BASE_URL}${urlPrefix}/entreprise/${r.expert!.slug}/articles/${r.slug}`;
                return `  <url><loc>${escapeXml(loc)}</loc><lastmod>${PURGE_LASTMOD}</lastmod></url>`;
            });

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
        return new NextResponse(xml, {
            status: 200,
            headers: {
                'Content-Type': 'application/xml; charset=utf-8',
                'X-Robots-Tag': 'noindex',
                'Cache-Control': 'public, max-age=3600, s-maxage=3600',
            },
        });
    } catch (err) {
        console.error('Purge sitemap error:', err);
        return new NextResponse('Service Unavailable', { status: 503 });
    }
}
