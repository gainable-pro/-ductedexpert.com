import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale, Locale, findRouteByPath, getLegacyRoute, getLocalizedUrl } from './lib/i18n';

/**
 * Mapping ISO Country Codes (from Vercel GeoIP) to supported DuctedExpert locales
 */
const COUNTRY_TO_LOCALE: Record<string, Locale> = {
    // German (de)
    'DE': 'de',
    'AT': 'de',
    'CH': 'de',
    'LI': 'de',
    'LU': 'de',

    // Spanish (es)
    'ES': 'es',
    'MX': 'es',
    'AR': 'es',
    'CO': 'es',
    'CL': 'es',
    'PE': 'es',
    'VE': 'es',
    'EC': 'es',
    'GT': 'es',
    'CU': 'es',
    'BO': 'es',
    'DO': 'es',
    'HN': 'es',
    'PY': 'es',
    'SV': 'es',
    'NI': 'es',
    'CR': 'es',
    'PA': 'es',
    'UY': 'es',
    'PR': 'es',
    'GQ': 'es',

    // Italian (it)
    'IT': 'it',
    'SM': 'it',
    'VA': 'it',

    // Finnish (fi)
    'FI': 'fi',

    // Arabic (ar)
    'SA': 'ar',
    'AE': 'ar',
    'QA': 'ar',
    'KW': 'ar',
    'BH': 'ar',
    'OM': 'ar',
    'EG': 'ar',
    'MA': 'ar',
    'DZ': 'ar',
    'TN': 'ar',
    'JO': 'ar',
    'LB': 'ar',
    'IQ': 'ar',
    'LY': 'ar',
    'SD': 'ar',
    'YE': 'ar',
    'SY': 'ar',
    'PS': 'ar',
};

function detectGeoLocale(request: NextRequest): Locale {
    // 1. Query parameter override for testing (?geo=DE, ?testCountry=ES)
    const testParam = (
        request.nextUrl.searchParams.get('geo') ||
        request.nextUrl.searchParams.get('testCountry')
    )?.toUpperCase();

    if (testParam) {
        if (isValidLocale(testParam.toLowerCase())) {
            return testParam.toLowerCase() as Locale;
        }
        if (COUNTRY_TO_LOCALE[testParam]) {
            return COUNTRY_TO_LOCALE[testParam];
        }
    }

    // 2. Vercel GeoIP Country Header or Edge geo
    const vercelCountry = (
        request.headers.get('x-vercel-ip-country') ||
        request.headers.get('cf-ipcountry') ||
        (request as unknown as { geo?: { country?: string } }).geo?.country
    )?.toUpperCase();

    if (vercelCountry && COUNTRY_TO_LOCALE[vercelCountry]) {
        return COUNTRY_TO_LOCALE[vercelCountry];
    }

    // 3. Fallback to browser Accept-Language header
    const acceptLang = request.headers.get('accept-language')?.toLowerCase() || '';
    if (acceptLang) {
        if (acceptLang.startsWith('fr') || acceptLang.startsWith('en')) {
            return 'en';
        }
        if (acceptLang.startsWith('de')) return 'de';
        if (acceptLang.startsWith('es')) return 'es';
        if (acceptLang.startsWith('it')) return 'it';
        if (acceptLang.startsWith('fi')) return 'fi';
        if (acceptLang.startsWith('ar')) return 'ar';

        const parts = acceptLang.split(',').map(p => p.trim().split(';')[0]);
        for (const p of parts) {
            const prefix = p.split('-')[0];
            if (prefix === 'en' || prefix === 'fr') return 'en';
            if (prefix === 'de') return 'de';
            if (prefix === 'es') return 'es';
            if (prefix === 'it') return 'it';
            if (prefix === 'fi') return 'fi';
            if (prefix === 'ar') return 'ar';
        }
    }

    return DEFAULT_LOCALE;
}

/**
 * Returns true if an incoming external pathname corresponds to a leaked French
 * gainable.fr route or programmatic crawl-trap URL that must return HTTP 410 Gone.
 * Note: middleware runs ONLY on incoming external request URLs (before NextResponse.rewrite),
 * so legitimate localized routes (e.g. /en/find-installer -> /find-installer) are never matched.
 */
function isPurgedFrenchOrTrapPath(pathname: string): boolean {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return false;

    const firstSegment = segments[0].toLowerCase();

    // French locale prefix /fr or /fr/* does not exist on ductedexpert.com
    if (firstSegment === 'fr') {
        return true;
    }

    const subPath = (
        isValidLocale(firstSegment)
            ? '/' + segments.slice(1).join('/')
            : pathname
    ).toLowerCase() || '/';

    if (
        subPath === '/entreprise' ||
        subPath.startsWith('/entreprise/') ||
        subPath === '/climatisation' ||
        subPath.startsWith('/climatisation/') ||
        subPath.startsWith('/climatisation-') ||
        subPath.startsWith('/installation-climatisation-') ||
        subPath === '/trouver-installateur' ||
        subPath.startsWith('/trouver-installateur/') ||
        subPath.startsWith('/trouver-diagnostiqueur') ||
        subPath.startsWith('/trouver-bureau-etude') ||
        subPath.startsWith('/diagnostic-immobilier') ||
        subPath === '/articles' ||
        subPath.startsWith('/articles/') ||
        subPath === '/post' ||
        subPath.startsWith('/post/') ||
        subPath === '/blog' ||
        subPath.startsWith('/blog/') ||
        subPath.startsWith('/pourquoi-gainable') ||
        subPath.startsWith('/la-solution-gainable') ||
        subPath.startsWith('/faq-visibilite-referencement') ||
        subPath === '/plan-du-site' ||
        subPath.startsWith('/plan-du-site/') ||
        subPath === '/hotellerie-restauration' ||
        subPath === '/bureau-etudes' ||
        subPath === '/sante' ||
        subPath === '/lyon' ||
        subPath === '/ciotat'
    ) {
        return true;
    }

    // Purge leaked French gainable.fr domestic artisan & system /pro/* profiles
    if (
        subPath === '/pro/gainable-fr' ||
        subPath === '/pro/redaction-gainable' ||
        subPath === '/pro/bureau-etude-gainable' ||
        subPath.startsWith('/pro/air-g-energie') ||
        subPath.startsWith('/pro/climatisation-pompe-a-chaleur-') ||
        subPath.startsWith('/pro/bureau-etude-thermique-') ||
        subPath.startsWith('/pro/diagnostic-immobilier-')
    ) {
        return true;
    }

    return false;
}

function goneResponse(): NextResponse {
    return new NextResponse('Gone', {
        status: 410,
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'X-Robots-Tag': 'noindex',
            'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
    });
}

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Skip static assets, API routes, or public files with extensions
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api') ||
        /\.(png|jpg|jpeg|gif|webp|svg|ico|mp4|webm|pdf|txt|xml|json|woff|woff2)$/i.test(pathname)
    ) {
        return NextResponse.next();
    }

    // Redirect trailing slashes (except root) with permanent 308
    if (pathname.length > 1 && pathname.endsWith('/')) {
        const cleanPath = pathname.slice(0, -1);
        return NextResponse.redirect(new URL(cleanPath + request.nextUrl.search, request.url), 308);
    }

    // 1. Permanent 308 GeoIP/Accept-Language orientation on root `/` with Vary header & NO Set-Cookie
    if (pathname === '/' || pathname === '') {
        const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
        const targetLocale: Locale = (cookieLocale && isValidLocale(cookieLocale))
            ? cookieLocale
            : detectGeoLocale(request);
        const redirectUrl = new URL(`/${targetLocale}${request.nextUrl.search}`, request.url);
        const response = NextResponse.redirect(redirectUrl, 308);
        response.headers.set('Vary', 'Accept-Language, x-vercel-ip-country');
        return response;
    }

    // 2. HTTP 410 Gone purge for all leaked French gainable.fr & crawl-trap routes
    if (isPurgedFrenchOrTrapPath(pathname)) {
        return goneResponse();
    }

    const segments = pathname.split('/').filter(Boolean);
    const firstSegment = segments[0]?.toLowerCase();

    // 3. 301 Redirect remaining legacy non-trap slugs (e.g. /labels -> /en/verified-expert, /cgu -> /en/terms-of-use)
    const legacyKey = getLegacyRoute(pathname);
    if (legacyKey) {
        const targetLocale: Locale = isValidLocale(firstSegment)
            ? firstSegment
            : (isValidLocale(request.cookies.get('NEXT_LOCALE')?.value)
                ? (request.cookies.get('NEXT_LOCALE')!.value as Locale)
                : DEFAULT_LOCALE);
        const targetUrl = getLocalizedUrl(legacyKey, targetLocale);
        return NextResponse.redirect(new URL(targetUrl + request.nextUrl.search, request.url), 301);
    }

    // 4. Explicit locale prefix (e.g. /en/..., /de/klimaanlage, /ar/hvac/saudi-arabia/riyadh)
    // CRITICAL PERFORMANCE FIX: Do NOT emit Set-Cookie on normal GET page requests so Vercel Edge can cache cleanly!
    if (isValidLocale(firstSegment)) {
        const locale: Locale = firstSegment;
        const remainingPath = '/' + segments.slice(1).join('/');

        const routeMatch = findRouteByPath(remainingPath);
        const internalPath = routeMatch ? routeMatch.internalPath : (remainingPath === '/' ? '/' : remainingPath);

        const rewriteUrl = new URL(internalPath, request.url);
        rewriteUrl.search = request.nextUrl.search;

        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-locale', locale);
        requestHeaders.set('x-pathname', pathname);

        return NextResponse.rewrite(rewriteUrl, {
            request: {
                headers: requestHeaders,
            },
        });
    }

    // 5. Unprefixed functional routes (e.g. /auth/login, /dashboard, /commercial, /admin, /demo, /inscription)
    const routeMatch = findRouteByPath(pathname);
    const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
    const targetLocale: Locale = (routeMatch && routeMatch.locale && isValidLocale(routeMatch.locale))
        ? routeMatch.locale
        : (isValidLocale(cookieLocale) ? cookieLocale : detectGeoLocale(request));

    const internalPath = routeMatch ? routeMatch.internalPath : pathname;

    const rewriteUrl = new URL(internalPath, request.url);
    rewriteUrl.search = request.nextUrl.search;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-locale', targetLocale);
    requestHeaders.set('x-pathname', pathname);

    return NextResponse.rewrite(rewriteUrl, {
        request: {
            headers: requestHeaders,
        },
    });
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
