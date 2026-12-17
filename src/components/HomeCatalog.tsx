'use client';

import Link from 'next/link';
import { listStores, searchProducts } from '@/lib/api';
import { topSeries } from '@/lib/rules';
import { useLoad } from '@/lib/useLoad';
import { CostumeCard } from './CostumeCard';
import { Reveal } from './Reveal';
import { StoreCard } from './StoreCard';
import { EmptyState, ErrorState, GridSkeleton } from './States';

export function HomeCatalog() {
  const products = useLoad(() => searchProducts({ limit: 24 }), 'beranda');
  const stores = useLoad(listStores, 'beranda-toko');
  const items = products.data;
  const series = items ? topSeries(items.map((p) => p.franchise_name), 10) : [];

  return (
    <>
      {series.length > 0 && (
        <section className="section" aria-labelledby="judul-anime">
          <div className="section-head"><h2 id="judul-anime">Cari berdasarkan anime</h2></div>
          <div className="chips">
            {series.map((name, i) => (
              <Reveal key={name} index={i}>
                <Link className="chip" href={`/cari/?q=${encodeURIComponent(name)}`} data-burst>{name}</Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="judul-terbaru">
        <div className="section-head">
          <h2 id="judul-terbaru">Kostum terbaru</h2>
          <Link href="/cari/">Lihat semua kostum</Link>
        </div>
        {products.error ? (
          <ErrorState error={products.error} retry={products.reload} />
        ) : !items ? (
          <GridSkeleton count={8} />
        ) : items.length === 0 ? (
          <EmptyState title="Belum ada kostum yang terbit" />
        ) : (
          <div className="grid">{items.slice(0, 12).map((item, i) => <CostumeCard key={item.product_id} item={item} index={i} />)}</div>
        )}
      </section>

      {/* Gangguan sudah dilaporkan oleh bagian katalog; bagian toko cukup disembunyikan. */}
      {Boolean(stores.data?.length) && (
        <section className="section" aria-labelledby="judul-toko">
          <div className="section-head">
            <h2 id="judul-toko">Toko rental</h2>
            <Link href="/toko/">Lihat semua toko</Link>
          </div>
          <div className="store-grid">
            {stores.data!.slice(0, 6).map((s, i) => <Reveal key={s.slug} index={i}><StoreCard store={s} /></Reveal>)}
          </div>
        </section>
      )}
    </>
  );
}
