import type { MetadataRoute } from 'next';
import { SITE } from './site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE}/`, lastModified: '2026-11-13', changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE}/privacy`, lastModified: '2026-11-13', changeFrequency: 'yearly', priority: 0.4 },
  ];
}
