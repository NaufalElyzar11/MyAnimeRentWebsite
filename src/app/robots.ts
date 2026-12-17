import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

/** Tanpa NEXT_PUBLIC_SITE_URL situs dianggap belum diluncurkan: mesin pencari dilarang mengindeks. */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  if (!base) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/akun/', '/masuk/', '/api/'] },
    sitemap: `${base}/sitemap.xml`,
  };
}
