import type { MetadataRoute } from 'next';
import { SITE } from './site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE}/`, lastModified: '2026-12-28', changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE}/privacy/`, lastModified: '2026-12-28', changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE}/support/`, lastModified: '2026-12-28', changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE}/terms/`, lastModified: '2026-12-28', changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE}/delete-account/`, lastModified: '2026-12-28', changeFrequency: 'yearly', priority: 0.4 },
  ];
}
