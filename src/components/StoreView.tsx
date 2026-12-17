'use client';

import Link from 'next/link';
import { getStore, listStores, searchProducts } from '@/lib/api';
import { storeDescription, storePath } from '@/lib/seo';
import type { ProductCard, StoreProfile } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { Breadcrumbs } from './Breadcrumbs';
import { CostumeCard } from './CostumeCard';
import { Reveal } from './Reveal';
import { ShareButton } from './ShareButton';
import { StoreAvatar, StoreCard } from './StoreCard';
import { EmptyState, ErrorState, GridSkeleton, Loading } from './States';

/** Daftar toko di /toko/. */
export function StoreView() {
  const { data, error, reload } = useLoad(listStores, 'daftar-toko');
  return (
    <>
      <Breadcrumbs items={[{ label: 'Toko rental' }]} />
      <div className="page-head">
        <h1>Toko rental</h1>
        <p>Pilih toko untuk melihat katalog dan aturan sewanya.</p>
      </div>
      {error ? <ErrorState error={error} retry={reload} />
        : !data ? <Loading label="Memuat daftar toko" />
        : data.length === 0 ? <EmptyState title="Belum ada toko yang terbit" />
        : <div className="store-grid">{data.map((s, i) => <Reveal key={s.slug} index={i}><StoreCard store={s} /></Reveal>)}</div>}
    </>
  );
}

/** Halaman slug yang HTML-nya dirender di server (ISR); diperbarui dari server begitu terbuka di browser. */
export function StaticStore({ store, products }: { store: StoreProfile; products: ProductCard[] }) {
  return <StoreDetail slug={store.slug} initialStore={store} initialProducts={products} />;
}

function StoreDetail({ slug, initialStore, initialProducts }: {
  slug: string;
  initialStore?: StoreProfile;
  initialProducts?: ProductCard[];
}) {
  const store = useLoad(() => getStore(slug), `toko:${slug}`);
  // Katalog satu toko: dimuat bertahap per 24 sampai habis (maks. batas offset server).
  const products = useLoad(async () => {
    const all = [];
    for (let offset = 0; offset <= 480; offset += 24) {
      const batch = await searchProducts({ store: slug, offset });
      all.push(...batch);
      if (batch.length < 24) break;
    }
    return all;
  }, `katalog-toko:${slug}`);

  // Data dari server dipakai dulu; bila server gagal dijawab, data itu tetap tampil.
  const shown = store.data === undefined ? initialStore : store.data;
  const catalog = products.data ?? initialProducts;
  if (store.error && !shown) return <ErrorState error={store.error} retry={store.reload} />;
  if (shown === undefined) return <Loading label="Memuat toko" />;
  if (shown === null) {
    return (
      <EmptyState title="Toko tidak ditemukan">
        <Link className="btn" href="/toko/">Lihat daftar toko</Link>
      </EmptyState>
    );
  }
  const s = shown;
  const rules = Boolean(s.policies || s.shipping_notes);
  return (
    <>
      <Breadcrumbs items={[{ label: 'Toko rental', href: '/toko/' }, { label: s.name }]} />
      <div className="store-banner">
        <StoreAvatar name={s.name} large />
        <div>
          <h1>{s.name}</h1>
          <p>{s.city}{s.ships_intercity ? ', bisa kirim antarkota' : ''}</p>
          {s.description && <p className="pre">{s.description}</p>}
        </div>
        <div className="banner-actions">
          {s.whatsapp && (
            <a className="btn btn-outline" href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
              WhatsApp toko
            </a>
          )}
          <ShareButton title={`${s.name} | MyAnimeRent`} text={storeDescription(s)}
            path={storePath(s.slug)} />
        </div>
      </div>
      <div className={rules ? 'store-layout with-aside' : 'store-layout'}>
        {rules && (
          <aside className="panel">
            <h2>Aturan sewa</h2>
            {s.policies && <p className="pre">{s.policies}</p>}
            {s.shipping_notes && <p className="pre">{s.shipping_notes}</p>}
          </aside>
        )}
        <section aria-labelledby="judul-katalog-toko">
          <h2 id="judul-katalog-toko">Katalog toko</h2>
          {products.error && !catalog ? <ErrorState error={products.error} retry={products.reload} />
            : !catalog ? <GridSkeleton />
            : catalog.length === 0 ? <EmptyState title="Toko ini belum menerbitkan kostum" />
            : <div className="grid">{catalog.map((p, i) => <CostumeCard key={p.product_id} item={p} index={i} />)}</div>}
        </section>
      </div>
    </>
  );
}
