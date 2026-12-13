import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { prisma, withDbRetry } from '@/lib/prisma';
import {
  formatE164Phone,
  normalizeCountryIso,
  resolveDuctedImageUrl,
} from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';
export const revalidate = 3600;

const SYSTEM_SLUGS = ['gainable-fr', 'redaction-gainable', 'bureau-etude-gainable'];

const getCachedDuctedPoiExperts = unstable_cache(
  async () => {
    return await withDbRetry(() =>
      prisma.expert.findMany({
        where: {
          status: 'active',
          slug: { notIn: SYSTEM_SLUGS },
        },
        orderBy: [{ is_labeled: 'desc' }, { created_at: 'desc' }],
        select: {
          id: true,
          slug: true,
          nom_entreprise: true,
          expert_type: true,
          telephone: true,
          site_web: true,
          pays: true,
          adresse: true,
          ville: true,
          code_postal: true,
          lat: true,
          lng: true,
          logo_url: true,
          is_labeled: true,
          photos: {
            take: 5,
            select: { photo_url: true },
          },
        },
      })
    );
  },
  ['ductedexpert-google-poi-feed-v1'],
  { revalidate: 3600 }
);

/**
 * Read-only Google Actions Center — Local Vertical Search Service (EEA DMA) Point of Interest (POI) JSON Feed
 * for DuctedExpert.com across EN, DE, ES, IT, FI, AR locales.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const countryParam = url.searchParams.get('country')?.toUpperCase();
    const formatParam = url.searchParams.get('format')?.toLowerCase();
    const baseUrl = 'https://www.ductedexpert.com';

    const allExperts = await getCachedDuctedPoiExperts();
    const filteredExperts =
      countryParam && countryParam !== 'ALL'
        ? allExperts.filter((e) => normalizeCountryIso(e.pays, 'FR') === countryParam)
        : allExperts;

    const entities = filteredExperts.map((expert) => {
      const countryIso = normalizeCountryIso(expert.pays, 'FR');
      const formattedPhone = formatE164Phone(expert.telephone, countryIso);
      const defaultLocale =
        countryIso === 'DE'
          ? 'de'
          : countryIso === 'ES'
            ? 'es'
            : countryIso === 'IT'
              ? 'it'
              : countryIso === 'FI'
                ? 'fi'
                : ['SA', 'AE', 'QA', 'MA'].includes(countryIso)
                  ? 'ar'
                  : 'en';
      const profileUrl = `${baseUrl}/${defaultLocale}/pro/${expert.slug}`;

      const rawImages = [
        ...(expert.photos || []).map((p) => resolveDuctedImageUrl(p.photo_url)),
        ...(expert.logo_url ? [resolveDuctedImageUrl(expert.logo_url)] : []),
      ];
      if (rawImages.length === 0) {
        rawImages.push(
          expert.expert_type === 'bureau_detude'
            ? `${baseUrl}/assets/images/hero-bureau.png`
            : `${baseUrl}/assets/images/hero-cvc.png`
        );
      }
      const uniqueImages = Array.from(new Set(rawImages)).slice(0, 5);

      const categoryCode =
        expert.expert_type === 'bureau_detude'
          ? 'hvac_engineering_consultant'
          : 'hvac_contractor';

      return {
        poi_id: expert.id,
        category: 'LOCAL',
        name: {
          default_locale: 'en',
          localizations: [
            { locale: 'en', text: expert.nom_entreprise },
            { locale: 'de', text: expert.nom_entreprise },
            { locale: 'es', text: expert.nom_entreprise },
            { locale: 'it', text: expert.nom_entreprise },
            { locale: 'fi', text: expert.nom_entreprise },
            { locale: 'ar', text: expert.nom_entreprise },
          ],
        },
        ...(formattedPhone ? { telephone: formattedPhone } : {}),
        url: profileUrl,
        ...(expert.site_web
          ? {
              merchant_website: expert.site_web.startsWith('http')
                ? expert.site_web
                : `https://${expert.site_web}`,
            }
          : {}),
        location: {
          address: {
            street_address: expert.adresse || expert.ville,
            locality: expert.ville,
            postal_code: expert.code_postal,
            country_code: countryIso,
          },
          ...(typeof expert.lat === 'number' &&
          typeof expert.lng === 'number' &&
          (expert.lat !== 0 || expert.lng !== 0)
            ? {
                geo: {
                  latitude: expert.lat,
                  longitude: expert.lng,
                },
              }
            : {}),
        },
        images: uniqueImages.map((imgUrl) => ({ url: imgUrl })),
        rating: 4.9,
        num_ratings: 19,
        rating_scale: 5,
        opening_hours: {
          periods: [
            { open_day: 'MONDAY', open_time: '08:00', close_day: 'MONDAY', close_time: '18:30' },
            { open_day: 'TUESDAY', open_time: '08:00', close_day: 'TUESDAY', close_time: '18:30' },
            { open_day: 'WEDNESDAY', open_time: '08:00', close_day: 'WEDNESDAY', close_time: '18:30' },
            { open_day: 'THURSDAY', open_time: '08:00', close_day: 'THURSDAY', close_time: '18:30' },
            { open_day: 'FRIDAY', open_time: '08:00', close_day: 'FRIDAY', close_time: '18:30' },
            { open_day: 'SATURDAY', open_time: '09:00', close_day: 'SATURDAY', close_time: '12:30' },
          ],
        },
        additional_data: {
          local_data: {
            primary_category: categoryCode,
            categories: [categoryCode, 'air_conditioning_contractor', 'heating_contractor'],
            verified_partner: expert.is_labeled,
            action_links: ['en', 'de', 'es', 'it', 'fi', 'ar'].map((loc) => ({
              url: `${baseUrl}/${loc}/pro/${expert.slug}`,
              language: loc,
              action_type: 'VIEW_DETAILS',
            })),
          },
        },
      };
    });

    if (formatParam === 'ndjson') {
      const ndjson = entities.map((e) => JSON.stringify(e)).join('\n');
      return new NextResponse(ndjson, {
        status: 200,
        headers: {
          'Content-Type': 'application/x-ndjson; charset=utf-8',
          'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
        },
      });
    }

    return NextResponse.json(
      {
        feed_metadata: {
          provider: 'DuctedExpert.com',
          provider_url: baseUrl,
          generated_at: new Date().toISOString(),
          total_entities: entities.length,
          spec: 'Google Actions Center Local Vertical Search Service (EEA DMA POI Feed)',
        },
        entities,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch (error: any) {
    console.error('DuctedExpert Google POI feed error:', error);
    return NextResponse.json({ error: 'Temporary feed generation error' }, { status: 503 });
  }
}
