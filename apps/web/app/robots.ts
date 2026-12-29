import type { MetadataRoute } from 'next';
import { siteIndexable, siteOrigin } from '../lib/site-seo';

export default function robots(): MetadataRoute.Robots {
  return {
    // Crawlers must be able to read the review site's noindex directive.
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    ...(siteIndexable &&
      siteOrigin && { sitemap: new URL('/sitemap.xml', siteOrigin).href }),
  };
}
