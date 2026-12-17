import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StaticStore } from '@/components/StoreView';
import { imageUrlFor } from '@/lib/image';
import { fetchStore, listPublicStores, listStoreProducts } from '@/lib/server-catalog';
import { siteUrl, storeDescription, storePath } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

// ISR, sama seperti halaman kostum (tag store:<slug>).
export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = await fetchStore(slug);
  if (!s) return { title: 'Toko tidak ditemukan', robots: { index: false } };
  const description = storeDescription(s);
  const cover = (await listPublicStores()).find((x) => x.slug === slug)?.cover_path;
  const image = imageUrlFor(cover);
  const title = `${s.name} | MyAnimeRent`;
  return {
    title: s.name,
    description,
    ...(siteUrl() ? { alternates: { canonical: storePath(slug) } } : {}),
    openGraph: {
      type: 'website', siteName: 'MyAnimeRent', locale: 'id_ID', title, description,
      ...(siteUrl() ? { url: storePath(slug) } : {}),
      ...(image ? { images: [{ url: image, alt: s.name }] } : {}),
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const store = await fetchStore(slug);
  if (!store) notFound();
  return (
    <div className="wrap">
      <StaticStore store={store} products={await listStoreProducts(slug)} />
    </div>
  );
}
