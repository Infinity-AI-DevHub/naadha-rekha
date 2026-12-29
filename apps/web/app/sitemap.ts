import type { MetadataRoute } from 'next';
import { siteIndexable, siteOrigin } from '../lib/site-seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return siteIndexable && siteOrigin ? [{ url: siteOrigin.href }] : [];
}
