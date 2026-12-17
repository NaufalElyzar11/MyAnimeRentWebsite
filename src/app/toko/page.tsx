import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { StoreView } from '@/components/StoreView';
import { storePath } from '@/lib/seo';

export const metadata: Metadata = { title: 'Toko rental' };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export default async function Page({ searchParams }: { searchParams: Promise<{ slug?: string | string[] }> }) {
  const { slug } = await searchParams;
  // Tautan lama /toko/?slug= dialihkan permanen ke halaman toko.
  if (typeof slug === 'string' && SLUG.test(slug)) permanentRedirect(storePath(slug));
  return (
    <div className="wrap">
      <StoreView />
    </div>
  );
}
