import { formatRupiah } from './format';
import type { ProductDetail, StoreProfile } from './types';

/** Alamat situs untuk tautan kanonik, sitemap, dan pratinjau. Kosong bila belum diisi (mis. saat uji lokal). */
export function siteUrl(): string | null {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export const productPath = (storeSlug: string, productSlug: string) =>
  `/kostum/${encodeURIComponent(storeSlug)}/${encodeURIComponent(productSlug)}/`;

export const storePath = (slug: string) => `/toko/${encodeURIComponent(slug)}/`;

const clip = (text: string, max = 200) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

/** Ringkasan untuk pratinjau tautan. Sengaja tidak menyebut stok: jadwal selalu dicek langsung. */
export function productDescription(p: ProductDetail): string {
  const series = p.franchise ? ` (${p.franchise})` : '';
  const price = p.price ? ` Mulai ${formatRupiah(p.price.amount_idr)} untuk ${p.price.duration_days} hari.` : '';
  return clip(`Sewa ${p.title}${series} dari ${p.store.name}, ${p.store.city}.${price} Cek tanggal yang sudah dipesan lalu ajukan sewa.`);
}

export function storeDescription(s: StoreProfile): string {
  const own = s.description?.replace(/\s+/g, ' ').trim();
  return clip(own || `Katalog kostum cosplay ${s.name} di ${s.city}. Lihat kostum, aturan sewa, dan cek tanggal yang sudah dipesan.`);
}
