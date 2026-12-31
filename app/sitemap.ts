import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cacto-store.vercel.app';
const API_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL || '';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${BASE_URL}/shop`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/our-story`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
  ];

  try {
    if (!API_URL) return staticRoutes;
    const res = await fetch(`${API_URL}?action=getProducts`, { next: { revalidate: 3600 } });
    const products = await res.json();

    if (!Array.isArray(products)) return staticRoutes;

    const productRoutes: MetadataRoute.Sitemap = products
      .filter((p: { id?: string }) => p.id)
      .map((p: { id: string }) => ({
        url: `${BASE_URL}/product/${encodeURIComponent(p.id)}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      }));

    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}