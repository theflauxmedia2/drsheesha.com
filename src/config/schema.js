import { SITE, SOCIAL_PROFILE_URLS } from './site.js';
import { absoluteImage, absoluteUrl, getPageSeo, normalizePath } from './seo.js';
import { RESERVATION_PROMPT, whatsappUrl } from '../utils/whatsapp.js';
import { HOME_FAQS } from '../data/faqs.js';

const homeUrl = absoluteUrl('/');

const restaurantSchema = {
  '@type': 'Restaurant',
  '@id': `${SITE.url}/#restaurant`,
  name: SITE.name,
  alternateName: SITE.legalName,
  description:
    'Shisha lounge and restaurant in Al Karama, Dubai — 40+ sheesha flavours, tandoori, biryani, Asian and Italian dishes, mocktails and late-night dining until 6 AM, with WhatsApp table reservations.',
  url: homeUrl,
  servesCuisine: ['Indian', 'Asian', 'Italian', 'Middle Eastern'],
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Shisha', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Dine-in', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Board games', value: true },
  ],
  image: absoluteImage(SITE.defaultOgImage),
  logo: {
    '@type': 'ImageObject',
    url: absoluteImage(SITE.logo),
    width: SITE.logoWidth,
    height: SITE.logoHeight,
  },
  telephone: SITE.phoneHref.replace('tel:', ''),
  email: SITE.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.locality,
    addressRegion: SITE.address.region,
    addressCountry: SITE.address.country,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: SITE.geo.latitude,
    longitude: SITE.geo.longitude,
  },
  hasMap: SITE.mapsUrl,
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: SITE.openingHoursSpecification.dayOfWeek,
      opens: SITE.openingHoursSpecification.opens,
      closes: SITE.openingHoursSpecification.closes,
    },
  ],
  acceptsReservations: true,
  sameAs: SOCIAL_PROFILE_URLS,
  hasMenu: SITE.menuUrl,
  potentialAction: {
    '@type': 'ReserveAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: whatsappUrl(RESERVATION_PROMPT),
      actionPlatform: [
        'http://schema.org/DesktopWebPlatform',
        'http://schema.org/MobileWebPlatform',
      ],
    },
    result: {
      '@type': 'Reservation',
      name: 'Table Reservation',
    },
  },
};

const websiteSchema = {
  '@type': 'WebSite',
  '@id': `${SITE.url}/#website`,
  name: SITE.name,
  url: homeUrl,
  description: restaurantSchema.description,
  publisher: { '@id': `${SITE.url}/#restaurant` },
  inLanguage: SITE.language,
};

export const buildJsonLd = (pathname) => {
  const path = normalizePath(pathname);
  const seo = getPageSeo(path);
  const pageUrl = absoluteUrl(path === '/' ? '/' : path);

  const graph = [websiteSchema, restaurantSchema];

  if (seo.indexable) {
    graph.push({
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: seo.title,
      description: seo.description,
      isPartOf: { '@id': `${SITE.url}/#website` },
      about: { '@id': `${SITE.url}/#restaurant` },
      inLanguage: SITE.language,
      primaryImageOfPage: absoluteImage(seo.post?.image ?? SITE.defaultOgImage),
    });
  }

  if (seo.post) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${pageUrl}#article`,
      headline: seo.post.title,
      description: seo.post.description,
      datePublished: seo.post.datePublished,
      image: absoluteImage(seo.post.image),
      keywords: seo.post.keywords.join(', '),
      inLanguage: SITE.language,
      author: { '@id': `${SITE.url}/#restaurant` },
      publisher: { '@id': `${SITE.url}/#restaurant` },
      mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
    });
  }

  if (path === '/') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: HOME_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  if (seo.indexable && path !== '/') {
    const crumbs = [
      { name: 'Home', item: homeUrl },
      ...(seo.post ? [{ name: 'Blog', item: absoluteUrl('/blog') }] : []),
      { name: seo.breadcrumb, item: pageUrl },
    ];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        ...crumb,
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
};
