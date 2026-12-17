import { createClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { CATALOG_TAG, REVALIDATE_SECONDS, storeTag } from './revalidate';
import type { ProductCard, ProductDetail, StoreListItem, StoreProfile } from './types';

/**
 * Data katalog untuk halaman yang dirender di server (ISR).
 * Memakai kunci publishable yang sama dengan browser; tidak ada kunci rahasia di sini.
 *
 * Hasilnya disimpan di cache Next dengan tag:
 * - `store:<slug>`: semua data milik satu toko (profil, katalog, detail kostumnya)
 * - `catalog`: daftar lintas toko (sitemap, daftar toko)
 * Worker Supabase memanggil /api/revalidate/ dengan tag ini setiap kali listing atau toko berubah,
 * jadi halaman terbaru muncul tanpa build ulang. REVALIDATE_SECONDS adalah jaring pengaman bila panggilan itu gagal.
 *
 * Bila server Supabase gagal menjawab, error dilempar (bukan dianggap "kosong"):
 * Next lalu tetap menyajikan halaman lama yang ada di cache, bukan menggantinya dengan 404.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
const client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

export const configured = Boolean(client);

async function rpc<T>(fn: string, args: object): Promise<T> {
  if (!client) throw new Error('[server] Alamat Supabase belum diisi (NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).');
  const { data, error } = await client.rpc(fn, args);
  if (error) throw new Error(`[server] ${fn} gagal: ${error.message}`);
  return data as T;
}

/** Bungkus fungsi dengan cache Next (per argumen) plus cache React (sekali per render). */
const cached = <A extends string[], T>(name: string, tags: (...args: A) => string[], fn: (...args: A) => Promise<T>) =>
  cache((...args: A): Promise<T> =>
    unstable_cache(() => fn(...args), [name, ...args], { tags: tags(...args), revalidate: REVALIDATE_SECONDS })());

export const listPublicStores = cached('stores', () => [CATALOG_TAG], () =>
  client ? rpc<StoreListItem[]>('list_public_stores', { p_city_code: null, p_limit: 100 }) : Promise.resolve([]));

export const listStoreProducts = cached('store-products', (slug) => [storeTag(slug)], async (storeSlug: string) => {
  const all: ProductCard[] = [];
  // Server membatasi 24 per halaman dan offset sampai 480.
  for (let offset = 0; offset <= 480; offset += 24) {
    const batch = await rpc<ProductCard[]>('search_products', {
      p_query: null, p_city_code: null, p_include_shipping: false, p_size: null,
      p_max_price_idr: null, p_store_slug: storeSlug, p_limit: 24, p_offset: offset,
    });
    all.push(...batch);
    if (batch.length < 24) break;
  }
  return all;
});

export const listAllProducts = cache(async (): Promise<ProductCard[]> => {
  const stores = await listPublicStores();
  return (await Promise.all(stores.map((s) => listStoreProducts(s.slug)))).flat();
});

export const fetchProduct = cached('product', (store) => [storeTag(store)], (storeSlug: string, productSlug: string) =>
  rpc<ProductDetail | null>('get_public_product', { p_store_slug: storeSlug, p_product_slug: productSlug }));

export const fetchStore = cached('store', (slug) => [storeTag(slug)], (slug: string) =>
  rpc<StoreProfile | null>('get_public_store', { p_slug: slug }));

/** Untuk mengalihkan tautan lama /kostum/?id=. Tidak di-cache: hanya dipakai untuk redirect. */
export const fetchProductById = (id: string) =>
  rpc<ProductDetail | null>('get_public_product_by_id', { p_product_id: id });
