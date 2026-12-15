import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://www.ductedexpert.com';

    return {
        rules: [
            {
                userAgent: [
                    'Googlebot',
                    'Bingbot',
                    'msnbot',
                    'Applebot',
                    'GPTBot',
                    'OAI-SearchBot',
                    'ChatGPT-User',
                    'ClaudeBot',
                    'Claude-SearchBot',
                    'Claude-User',
                    'PerplexityBot',
                    'Perplexity-User',
                    'Google-Extended',
                    'Applebot-Extended',
                ],
                allow: ['/', '/api/feeds/'],
                disallow: ['/dashboard', '/api', '/admin', '/commercial'],
            },
            {
                userAgent: '*',
                allow: [
                    '/',
                    '/api/feeds/',
                    '/_next/static/',
                    '/_next/image',
                ],
                disallow: [
                    '/dashboard',
                    '/api',
                    '/admin',
                    '/commercial',
                    '/_next/data/',
                    '/*?dpl=*',
                ],
            },
            {
                userAgent: ['Bytespider', 'CCBot'],
                disallow: '/',
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
        host: baseUrl,
    };
}
