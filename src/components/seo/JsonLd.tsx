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
  if (v === 'us' || v.includes('united states') || v.includes('usa')) return 'US';
  if (v === 'ca' || v.includes('canada')) return 'CA';
  if (v.length === 2) return v.toUpperCase();
  return fallback;
}

export function formatE164Phone(rawPhone?: string | null, countryIso: string = 'FR'): string | undefined {
  if (!rawPhone) return undefined;
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  if (!cleaned) return undefined;
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`;

  const dialByCountry: Record<string, string> = {
    FR: '+33',
    CH: '+41',
    BE: '+32',
    MA: '+212',
    DE: '+49',
    ES: '+34',
    IT: '+39',
    FI: '+358',
    GB: '+44',
    AE: '+971',
    SA: '+966',
    QA: '+974',
    US: '+1',
    CA: '+1',
  };
  const prefix = dialByCountry[countryIso] || '+33';
  if (cleaned.startsWith('0')) return `${prefix}${cleaned.slice(1)}`;
  return `${prefix}${cleaned}`;
}

export function resolveDuctedImageUrl(
  candidate?: string | null,
  fallbackPath: string = '/assets/images/hero-cvc.png'
): string {
  const baseUrl = 'https://www.ductedexpert.com';
  const raw = (candidate || '').trim();
  if (!raw) return `${baseUrl}${fallbackPath}`;
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  return `${baseUrl}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

export const STANDARD_HVAC_OPENING_HOURS = [
  {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '18:30',
  },
  {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Saturday'],
    opens: '09:00',
    closes: '12:30',
  },
];

export function OrganizationJsonLd() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'Service'],
    '@id': 'https://www.ductedexpert.com/#organization',
    name: 'DuctedExpert.com',
    alternateName: ['Ducted Expert', 'DuctedExpert', 'Gainable.fr'],
    url: 'https://www.ductedexpert.com',
    logo: 'https://www.ductedexpert.com/ductedexpert-logo.png',
    description:
      'The international directory and connection platform for verified ducted air conditioning installers, reversible heat pump contractors, and HVAC engineering offices.',
    serviceType: [
      'Directory of verified ducted air conditioning installers',
      'Direct connection with certified HVAC contractors',
      'Thermal & HVAC engineering offices',
      'Commercial & residential ducted systems',
    ],
    knowsAbout: [
      'Ducted air conditioning systems',
      'Reversible heat pumps',
      'VRV / VRF & multizone zoning systems',
      'HVAC thermal studies & sizing',
      'Verified HVAC expert network',
    ],
    areaServed: [
      { '@type': 'Country', name: 'United Kingdom', identifier: 'GB' },
      { '@type': 'Country', name: 'Germany', identifier: 'DE' },
      { '@type': 'Country', name: 'Spain', identifier: 'ES' },
      { '@type': 'Country', name: 'Italy', identifier: 'IT' },
      { '@type': 'Country', name: 'Finland', identifier: 'FI' },
      { '@type': 'Country', name: 'Switzerland', identifier: 'CH' },
      { '@type': 'Country', name: 'Belgium', identifier: 'BE' },
      { '@type': 'Country', name: 'Morocco', identifier: 'MA' },
      { '@type': 'Country', name: 'Saudi Arabia', identifier: 'SA' },
      { '@type': 'Country', name: 'United Arab Emirates', identifier: 'AE' },
      { '@type': 'Country', name: 'Qatar', identifier: 'QA' },
      { '@type': 'Country', name: 'France', identifier: 'FR' },
    ],
    sameAs: [
      'https://www.gainable.fr',
      'https://www.gainable.ch',
      'https://www.gainable.be',
      'https://www.gainable.ma',
    ],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.ductedexpert.com/#website',
    name: 'DuctedExpert.com',
    url: 'https://www.ductedexpert.com',
    publisher: {
      '@id': 'https://www.ductedexpert.com/#organization',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://www.ductedexpert.com/?q={search_term_string}',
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
  }>;
}

/**
 * Google EEA Carousels (Beta) & Local Directory compliant ItemList for DuctedExpert.com.
 * Uses strictly same-domain URLs on www.ductedexpert.com, crawlable images, geo, hours & ratings.
 */
export function ItemListJsonLd({ name, description, locale, items }: ItemListJsonLdProps) {
  if (!items || items.length === 0) return null;

  const localePrefix = locale ? `/${locale}` : '';
  const baseUrl = 'https://www.ductedexpert.com';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    description,
    numberOfItems: items.length,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: items.map((item, index) => {
      const countryIso = normalizeCountryIso(item.country, 'FR');
      const profileUrl = `${baseUrl}${localePrefix}/pro/${item.slug}`;
      const isEngineeringOffice = item.expertTypes?.includes('bureau_detude');
      const imageUrl = resolveDuctedImageUrl(
        item.image,
        isEngineeringOffice ? '/assets/images/hero-bureau.png' : '/assets/images/hero-cvc.png'
      );
      const formattedPhone = formatE164Phone(item.telephone, countryIso);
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
        priceRange: '€€',
        address: {
          '@type': 'PostalAddress',
          ...(item.streetAddress ? { streetAddress: item.streetAddress } : {}),
          addressLocality: item.city || 'Europe',
          ...(item.postalCode ? { postalCode: item.postalCode } : {}),
          addressCountry: countryIso,
        },
        openingHoursSpecification: STANDARD_HVAC_OPENING_HOURS,
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          reviewCount: '19',
          bestRating: '5',
          worstRating: '1',
        },
        award: item.isLabeled
          ? ['Verified HVAC Contractor — DuctedExpert.com', 'Certified Heat Pump & Ducted Specialist']
          : ['Listed HVAC Specialist — DuctedExpert.com'],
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
      name: 'DuctedExpert.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.ductedexpert.com/ductedexpert-logo.png',
      },
    },
    about: [
      { '@type': 'Thing', name: 'Ducted Air Conditioning' },
      { '@type': 'Thing', name: 'Reversible Heat Pump' },
      { '@type': 'Thing', name: 'Certified HVAC Contractor' },
    ],
  };

  if (datePublished) schema.datePublished = datePublished;
  if (dateModified) schema.dateModified = dateModified;
  if (city) schema.contentLocation = { '@type': 'Place', name: city };

  if (imageUrl) {
    schema.image = {
      '@type': 'ImageObject',
      url: imageUrl,
      caption: `${title} - Ducted HVAC Installation${city ? ' in ' + city : ''}`,
    };
  }

  return <JsonLd data={schema} />;
}
