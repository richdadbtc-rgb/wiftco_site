import type { MetadataRoute } from 'next';
import { PUBLIC_PAGES, SITE_URL } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  // List canonical, indexable pages only. Do not fabricate last-modified dates.
  return Object.keys(PUBLIC_PAGES).map(path => ({ url: `${SITE_URL}${path === '/' ? '' : path}` }));
}
