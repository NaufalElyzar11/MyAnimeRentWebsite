import { notFound, permanentRedirect } from 'next/navigation';
import { fetchProductById } from '@/lib/server-catalog';
import { productPath } from '@/lib/seo';

// Tautan lama /kostum/?id=<uuid> (dari versi statis atau aplikasi) dialihkan permanen ke halaman slug.
const isUuid = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams;
  if (typeof id !== 'string' || !isUuid(id)) notFound();
  const product = await fetchProductById(id);
  if (!product) notFound();
  permanentRedirect(productPath(product.store.slug, product.slug));
}
