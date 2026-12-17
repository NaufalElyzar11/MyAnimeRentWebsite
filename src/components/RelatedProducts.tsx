'use client';

import Link from 'next/link';
import { searchProducts } from '@/lib/api';
import { storePath } from '@/lib/seo';
import { useLoad } from '@/lib/useLoad';
import { CostumeCard } from './CostumeCard';

/** Pelengkap saja: bila gagal atau kosong, bagian ini tidak ditampilkan. */
export function RelatedProducts({ productId, storeSlug, storeName }: { productId: string; storeSlug: string; storeName: string }) {
  const { data } = useLoad(() => searchProducts({ store: storeSlug, limit: 5 }), `lain:${storeSlug}`);
  const others = data?.filter((p) => p.product_id !== productId).slice(0, 4);
  if (!others?.length) return null;
  return (
    <section className="section" aria-labelledby="judul-lain">
      <div className="section-head">
        <h2 id="judul-lain">Kostum lain dari {storeName}</h2>
        <Link href={storePath(storeSlug)}>Lihat toko</Link>
      </div>
      <div className="grid">{others.map((item, i) => <CostumeCard key={item.product_id} item={item} index={i} />)}</div>
    </section>
  );
}
