import type { Metadata } from 'next';

const name = 'Naada Rekha';
const title = 'Naada Rekha Live in Concert | නාද රේඛා';
const event = {
  name: 'Naada Rekha Live in Concert',
  date: '2027-03-26',
  venue: 'Colombo Lotus Tower',
  streetAddress: '320, Dr. D. R. Wijewardena Mawatha',
  city: 'Colombo',
  country: 'LK',
};
const description =
  'Naada Rekha Live in Concert takes place on 26 March 2027 at Lotus Tower, Colombo. Explore the lineup and sign up for ticket updates.';
const image = {
  url: '/naada-rekha-stage.jpg',
  width: 1774,
  height: 887,
  alt: 'A concert crowd facing a stage lit in red and gold',
};

function readSiteOrigin(value: string | undefined): URL | undefined {
  if (!value) return undefined;
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'NEXT_PUBLIC_SITE_URL must be an HTTPS origin with no path, credentials, query, or fragment.',
    );
  }
  return url;
}

export const siteOrigin = readSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);
const indexSetting = process.env.SITE_INDEXABLE ?? 'false';
if (indexSetting !== 'true' && indexSetting !== 'false') {
  throw new Error('SITE_INDEXABLE must be true or false.');
}
export const siteIndexable = indexSetting === 'true';
if (siteIndexable && !siteOrigin) {
  throw new Error('NEXT_PUBLIC_SITE_URL is required for an indexable build.');
}

export const siteMetadata: Metadata = {
  title,
  description,
  applicationName: name,
  robots: { index: siteIndexable, follow: siteIndexable },
  ...(siteOrigin && {
    metadataBase: siteOrigin,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: '/',
      siteName: name,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }),
};

export function homepageStructuredData() {
  if (!siteIndexable || !siteOrigin) return null;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name,
        alternateName: 'නාද රේඛා',
        url: siteOrigin.href,
        inLanguage: 'en',
      },
      {
        '@type': 'MusicEvent',
        name: event.name,
        startDate: event.date,
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        url: siteOrigin.href,
        image: [new URL(image.url, siteOrigin).href],
        description,
        location: {
          '@type': 'Place',
          name: event.venue,
          address: {
            '@type': 'PostalAddress',
            streetAddress: event.streetAddress,
            addressLocality: event.city,
            addressCountry: event.country,
          },
        },
        organizer: {
          '@type': 'Organization',
          name: 'VkV Design & Construction',
        },
      },
    ],
  };
}
