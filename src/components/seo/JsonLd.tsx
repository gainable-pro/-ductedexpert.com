import React from 'react';

export interface JsonLdProps {
  data: Record<string, any>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function normalizeCountryIso(raw?: string | null, fallback: string = 'GB'): string {
  if (!raw) return fallback;
  const v = raw.trim().toLowerCase();
  if (v === 'fr' || v.includes('france')) return 'FR';
  if (v === 'ma' || v.includes('maroc') || v.includes('morocco')) return 'MA';
  if (v === 'ch' || v.includes('suisse') || v.includes('switzerland') || v.includes('schweiz')) return 'CH';
  if (v === 'be' || v.includes('belgique') || v.includes('belgium') || v.includes('belgi')) return 'BE';
  if (v === 'de' || v.includes('germany') || v.includes('deutschland') || v.includes('allemagne')) return 'DE';
  if (v === 'es' || v.includes('spain') || v.includes('espagne') || v.includes('espa')) return 'ES';
  if (v === 'it' || v.includes('italy') || v.includes('italie') || v.includes('italia')) return 'IT';
  if (v === 'fi' || v.includes('finland') || v.includes('finlande') || v.includes('suomi')) return 'FI';
  if (v === 'gb' || v === 'uk' || v.includes('united kingdom') || v.includes('royaume-uni')) return 'GB';
  if (v === 'ae' || v.includes('emirates') || v.includes('dubai')) return 'AE';
  if (v === 'sa' || v.includes('saudi')) return 'SA';
  if (v === 'qa' || v.includes('qatar')) return 'QA';
  if (v === 'us' || v.includes('united states') || v.includes('usa') || v.includes('etats-unis') || v.includes('états-unis')) return 'US';
  if (v === 'ca' || v.includes('canada') || v.includes('quebec') || v.includes('québec')) return 'CA';
  if (v === 'au' || v.includes('australia') || v.includes('australie')) return 'AU';
  if (v === 'lu' || v.includes('luxembourg')) return 'LU';
  if (v === 'pt' || v.includes('portugal')) return 'PT';
  if (v === 'nl' || v.includes('netherlands') || v.includes('pays-bas')) return 'NL';
  if (v === 'at' || v.includes('austria') || v.includes('autriche')) return 'AT';
  if (v.length === 2) return v.toUpperCase();
  return fallback;
}

export function sanitizePostalCode(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || /^0+$/.test(trimmed) || /^(n\/a|na|none|-|null|undefined)$/i.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}

export function resolveProNativeLocale(rawCountry?: string | null): 'en' | 'de' | 'es' | 'it' | 'fi' | 'ar' {
  const iso = normalizeCountryIso(rawCountry, 'GB');
  if (iso === 'DE') return 'de';
  if (iso === 'ES') return 'es';
  if (iso === 'IT') return 'it';
  if (iso === 'FI') return 'fi';
  if (['SA', 'AE', 'QA', 'MA'].includes(iso)) return 'ar';
  return 'en';
}

export function formatE164Phone(rawPhone?: string | null, countryIso: string = 'GB'): string | undefined {
  if (!rawPhone) return undefined;
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  if (!cleaned) return undefined;
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`;

  const dialByCountry: Record<string, string> = {
    GB: '+44',
    US: '+1',
    CA: '+1',
    DE: '+49',
    CH: '+41',
    ES: '+34',
    IT: '+39',
    FI: '+358',
    SA: '+966',
    AE: '+971',
    QA: '+974',
    MA: '+212',
    AU: '+61',
    BE: '+32',
    FR: '+33',
  };
  const prefix = dialByCountry[countryIso] || '+44';
  if (cleaned.startsWith('0')) return `${prefix}${cleaned.slice(1)}`;
  return `${prefix}${cleaned}`;
}

export function resolveDuctedImageUrl(
  candidate?: string | null,
  fallbackPath: string = '/ductedexpert-logo.png'
): string {
  const baseUrl = 'https://www.ductedexpert.com';
  const raw = (candidate || '').trim();
  if (!raw) return `${baseUrl}${fallbackPath}`;
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  return `${baseUrl}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

export function OrganizationJsonLd() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://www.ductedexpert.com/#organization',
    name: 'DuctedExpert',
    alternateName: ['Ducted Expert', 'DuctedExpert.com'],
    url: 'https://www.ductedexpert.com',
    logo: 'https://www.ductedexpert.com/ductedexpert-logo.png',
    description:
      'International zero-commission platform connecting property owners and architects directly with licensed concealed ducted air conditioning contractors, VRF/VRV specialists, and central HVAC engineering offices.',
    knowsAbout: [
      'Concealed ducted air conditioning systems',
      'VRF / VRV multi-zone climate engineering',
      'Central inverter heat pumps',
      'BTU thermal load & static pressure ductwork design',
      'Licensed HVAC contractor verification',
    ],
    areaServed: [
      { '@type': 'Country', name: 'United Kingdom', identifier: 'GB' },
      { '@type': 'Country', name: 'United States', identifier: 'US' },
      { '@type': 'Country', name: 'Canada', identifier: 'CA' },
      { '@type': 'Country', name: 'Germany', identifier: 'DE' },
      { '@type': 'Country', name: 'Switzerland', identifier: 'CH' },
      { '@type': 'Country', name: 'Spain', identifier: 'ES' },
      { '@type': 'Country', name: 'Italy', identifier: 'IT' },
      { '@type': 'Country', name: 'Finland', identifier: 'FI' },
      { '@type': 'Country', name: 'Saudi Arabia', identifier: 'SA' },
      { '@type': 'Country', name: 'United Arab Emirates', identifier: 'AE' },
      { '@type': 'Country', name: 'Qatar', identifier: 'QA' },
      { '@type': 'Country', name: 'Morocco', identifier: 'MA' },
    ],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.ductedexpert.com/#website',
    name: 'DuctedExpert',
    url: 'https://www.ductedexpert.com',
    publisher: {
      '@id': 'https://www.ductedexpert.com/#organization',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://www.ductedexpert.com/en?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
    </>
  );
}

export interface ItemListJsonLdProps {
  name: string;
  description: string;
  locale?: string;
  items: Array<{
    name: string;
    slug: string;
    city?: string;
    postalCode?: string;
    streetAddress?: string;
    country?: string;
    image?: string;
    telephone?: string | null;
    lat?: number | null;
    lng?: number | null;
    expertTypes?: string[];
    isLabeled?: boolean;
    ratingValue?: number | null;
    reviewCount?: number | null;
  }>;
}

/**
 * Clean ItemList JSON-LD for DuctedExpert.
 * Strictly emits verified factual business fields — zero fabricated ratings, reviews, or opening hours.
 */
export function ItemListJsonLd({ name, description, locale, items }: ItemListJsonLdProps) {
  if (!items || items.length === 0) return null;

  const localePrefix = locale ? `/${locale}` : '/en';
  const baseUrl = 'https://www.ductedexpert.com';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    description,
    numberOfItems: items.length,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: items.map((item, index) => {
      const countryIso = normalizeCountryIso(item.country, 'GB');
      const nativeProLocale = resolveProNativeLocale(countryIso);
      const profileUrl = `${baseUrl}/${nativeProLocale}/pro/${item.slug}`;
      const isEngineeringOffice = item.expertTypes?.includes('bureau_detude');
      const imageUrl = resolveDuctedImageUrl(item.image, '/ductedexpert-logo.png');
      const formattedPhone = formatE164Phone(item.telephone, countryIso);
      const cleanZip = sanitizePostalCode(item.postalCode);
      const hasValidCoords =
        typeof item.lat === 'number' &&
        typeof item.lng === 'number' &&
        (item.lat !== 0 || item.lng !== 0);

      const businessItem: Record<string, any> = {
        '@type': isEngineeringOffice ? 'ProfessionalService' : 'HVACBusiness',
        '@id': `${profileUrl}#business`,
        name: item.name,
        url: profileUrl,
        image: [imageUrl],
        address: {
          '@type': 'PostalAddress',
          ...(item.streetAddress ? { streetAddress: item.streetAddress } : {}),
          ...(item.city ? { addressLocality: item.city } : {}),
          ...(cleanZip ? { postalCode: cleanZip } : {}),
          addressCountry: countryIso,
        },
      };

      if (formattedPhone) {
        businessItem.telephone = formattedPhone;
      }

      if (hasValidCoords) {
        businessItem.geo = {
          '@type': 'GeoCoordinates',
          latitude: item.lat,
          longitude: item.lng,
        };
      }

      if (typeof item.reviewCount === 'number' && item.reviewCount > 0 && typeof item.ratingValue === 'number') {
        businessItem.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: String(item.ratingValue),
          reviewCount: String(item.reviewCount),
          bestRating: '5',
          worstRating: '1',
        };
      }

      return {
        '@type': 'ListItem',
        position: index + 1,
        item: businessItem,
      };
    }),
  };

  return <JsonLd data={schema} />;
}

export interface ArticleJsonLdProps {
  title: string;
  description: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  authorName: string;
  imageUrl?: string;
  city?: string;
}

export function ArticleJsonLd({
  title,
  description,
  url,
  datePublished,
  dateModified,
  authorName,
  imageUrl,
  city,
}: ArticleJsonLdProps) {
  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    headline: title,
    description: description,
    author: {
      '@type': 'Organization',
      name: authorName,
      url: 'https://www.ductedexpert.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'DuctedExpert',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.ductedexpert.com/ductedexpert-logo.png',
      },
    },
    about: [
      { '@type': 'Thing', name: 'Concealed Ducted Air Conditioning' },
      { '@type': 'Thing', name: 'VRF Multi-Zone Climate Systems' },
      { '@type': 'Thing', name: 'Central HVAC Engineering' },
    ],
  };

  if (datePublished) schema.datePublished = datePublished;
  if (dateModified) schema.dateModified = dateModified;
  if (city) schema.contentLocation = { '@type': 'Place', name: city };

  if (imageUrl) {
    schema.image = {
      '@type': 'ImageObject',
      url: imageUrl,
      caption: `${title} — Concealed Ducted HVAC${city ? ' in ' + city : ''}`,
    };
  }

  return <JsonLd data={schema} />;
}
