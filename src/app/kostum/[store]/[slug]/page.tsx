import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StaticProduct } from '@/components/ProductView';
import { imageUrlFor } from '@/lib/image';
import { fetchProduct } from '@/lib/server-catalog';
import { productDescription, productPath, siteUrl } from '@/lib/seo';

type Props = { params: Promise<{ store: string; slug: string }> };

// ISR: halaman dibuat saat pertama dikunjungi, lalu disajikan dari cache.
// Diperbarui lewat /api/revalidate/ (tag store:<slug>) begitu listing berubah, atau paling lambat tiap 1 jam.
export const revalidate = 3600;

// Tidak ada yang dibuat saat build: build tidak butuh Supabase, dan kostum baru langsung punya halaman.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { store, slug } = await params;
  const p = await fetchProduct(store, slug);
  if (!p) return { title: 'Kostum tidak ditemukan', robots: { index: false } };
  const description = productDescription(p);
  const image = imageUrlFor(p.images[0]?.path);
  const title = `${p.title} | MyAnimeRent`;
  return {
    title: p.title,
    description,
    ...(siteUrl() ? { alternates: { canonical: productPath(store, slug) } } : {}),
    openGraph: {
      type: 'website', siteName: 'MyAnimeRent', locale: 'id_ID', title, description,
      ...(siteUrl() ? { url: productPath(store, slug) } : {}),
      ...(image ? { images: [{ url: image, alt: p.images[0]?.alt || p.title }] } : {}),
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function Page({ params }: Props) {
  const { store, slug } = await params;
  const product = await fetchProduct(store, slug);
  if (!product) notFound();
  return (
    <div className="wrap">
      <StaticProduct initial={product} />
    </div>
  );
}
