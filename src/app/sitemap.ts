import type { MetadataRoute } from 'next';
import { listAllProducts, listPublicStores } from '@/lib/server-catalog';
import { productPath, siteUrl, storePath } from '@/lib/seo';

// Dibuat saat diminta (bukan saat build, agar build tidak butuh Supabase). Datanya tetap dari cache
// katalog (tag catalog dan store:<slug>), jadi tidak membebani database.
export const dynamic = 'force-dynamic';

/** Daftar halaman untuk mesin pencari. Kosong bila NEXT_PUBLIC_SITE_URL belum diisi. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  if (!base) return [];
  const [stores, products] = await Promise.all([listPublicStores(), listAllProducts()]);
  return [
    { url: `${base}/` },
    { url: `${base}/cari/` },
    { url: `${base}/toko/` },
    ...stores.map((s) => ({ url: `${base}${storePath(s.slug)}` })),
    ...products.map((p) => ({ url: `${base}${productPath(p.store_slug, p.product_slug)}`, lastModified: p.updated_at })),
  ];
}
