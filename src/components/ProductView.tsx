'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getProduct } from '@/lib/api';
import { formatRupiah, updatedAgo } from '@/lib/format';
import { productDescription, productPath, storePath } from '@/lib/seo';
import type { ProductDetail } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useAuth } from './AuthProvider';
import { Breadcrumbs } from './Breadcrumbs';
import { Booking } from './Booking';
import { BuyBar } from './BuyBar';
import { Photo } from './Photo';
import { RelatedProducts } from './RelatedProducts';
import { ShareButton } from './ShareButton';
import { StoreAvatar } from './StoreCard';
import { EmptyState, Loading } from './States';

function Gallery({ product }: { product: ProductDetail }) {
  const [index, setIndex] = useState(0);
  const image = product.images[index] ?? product.images[0];
  return (
    <div className="gallery">
      {/* key: foto baru muncul dengan animasi; data-zoom: perbesar di titik kursor. */}
      <div key={image?.path ?? 'kosong'} className="gallery-main" data-zoom={image ? true : undefined}>
        <Photo path={image?.path} alt={image?.alt || product.title} eager />
      </div>
      {product.images.length > 1 && (
        <div className="thumbs">
          {product.images.map((img, i) => (
            <button key={img.path} type="button" aria-pressed={i === index} aria-label={`Foto ${i + 1}`}
              onClick={() => setIndex(i)}>
              <Photo path={img.path} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const NotFound = () => (
  <EmptyState title="Kostum tidak ditemukan">
    <p>Mungkin sudah tidak disewakan atau tautannya keliru.</p>
    <Link className="btn" href="/cari/">Cari kostum lain</Link>
  </EmptyState>
);

/**
 * Halaman slug yang HTML-nya dirender di server (ISR), jadi nama, foto, dan harga sudah ada tanpa JavaScript.
 * Begitu terbuka di browser, datanya diperbarui dari server; jadwal tanggal selalu diambil langsung.
 */
export function StaticProduct({ initial }: { initial: ProductDetail }) {
  const live = useLoad(() => getProduct(initial.id), `kostum:${initial.id}`);
  if (live.data === null) return <NotFound />;
  return <ProductPage product={live.data ?? initial} />;
}

/** Pilihan di URL dibaca setelah halaman tampil agar HTML di cache sama untuk semua pengunjung. */
function useUrlChoice() {
  const [choice, setChoice] = useState<{ size: string | null; start: string | null; last: string | null } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setChoice({ size: q.get('ukuran'), start: q.get('mulai'), last: q.get('sampai') });
  }, []);
  return choice;
}

function ProductPage({ product }: { product: ProductDetail }) {
  const { user } = useAuth();
  const choice = useUrlChoice();

  useEffect(() => {
    document.title = `${product.title} | MyAnimeRent`;
  }, [product.title]);

  const { price, store } = product;
  const series = product.franchise;
  return (
    <div className="has-buybar">
      <Breadcrumbs items={[
        { label: 'Katalog', href: '/cari/' },
        ...(series ? [{ label: series, href: `/cari/?q=${encodeURIComponent(series)}` }] : []),
        { label: product.title },
      ]} />
      <article className="detail">
        <Gallery key={product.id} product={product} />
        <div className="summary">
          <h1>{product.title}</h1>
          <p className="muted">{[product.character, product.franchise].filter(Boolean).join(', ')}</p>
          {price ? (
            <>
              <p className="price-big"><b>{formatRupiah(price.amount_idr)}</b> <span>/ {price.duration_days} hari</span></p>
              <p className="muted small">
                {price.deposit_idr ? `Deposit ${formatRupiah(price.deposit_idr)}, dibayar terpisah.` : 'Tidak ada deposit tercantum.'}
                {price.extra_day_idr ? ` Tambahan ${formatRupiah(price.extra_day_idr)} per hari.` : ''}
              </p>
            </>
          ) : (
            <p>Harga belum dicantumkan.</p>
          )}
          <Link className="store-card seller" href={storePath(store.slug)}>
            <StoreAvatar name={store.name} />
            <div>
              <h2 className="sr-only">Disewakan oleh</h2>
              <h3>{store.name}</h3>
              <p>{store.city}{store.ships_intercity ? ', bisa kirim antarkota' : ''}</p>
            </div>
          </Link>
          <div className="share-row">
            <ShareButton title={`${product.title} | MyAnimeRent`} text={productDescription(product)}
              path={productPath(store.slug, product.slug)} />
          </div>
        </div>
        {/* key: pilihan & isian direset bila listing atau akun berganti */}
        {choice ? (
          <Booking key={`${product.id}:${user?.id ?? 'tamu'}`} product={product} initial={choice} />
        ) : (
          <section id="kotak-sewa" className="booking" aria-label="Cek tanggal"><Loading label="Memuat jadwal" /></section>
        )}
        <div className="details">
          {product.description && (
            <section><h2>Tentang kostum ini</h2><p className="pre">{product.description}</p></section>
          )}
          {Boolean(product.package_contents?.length) && (
            <section><h2>Isi paket</h2><ul>{product.package_contents!.map((x, i) => <li key={i}>{x}</li>)}</ul></section>
          )}
          {(product.size_notes || product.variants.some((v) => Object.keys(v.measurements_cm ?? {}).length)) && (
            <section>
              <h2>Ukuran</h2>
              {product.size_notes && <p className="pre">{product.size_notes}</p>}
              {product.variants.map((v) => {
                const m = Object.entries(v.measurements_cm ?? {});
                return m.length ? (
                  <p key={v.id}><b>{v.size}:</b> {m.map(([k, n]) => `${k.replaceAll('_', ' ')} ${n} cm`).join(', ')}</p>
                ) : null;
              })}
            </section>
          )}
          <p className="muted small" suppressHydrationWarning>Listing diperbarui {updatedAgo(product.updated_at)}.</p>
        </div>
      </article>
      <RelatedProducts productId={product.id} storeSlug={store.slug} storeName={store.name} />
      <BuyBar key={product.id} price={price} />
    </div>
  );
}
