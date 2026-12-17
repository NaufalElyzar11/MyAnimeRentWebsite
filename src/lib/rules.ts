import type { Price } from './types';

/** Sama dengan rumus server & app: harga paket + hari tambahan x tarif harian. */
export function estimateRent(price: Price, days: number): number {
  const extra = Math.max(0, days - price.duration_days);
  const perDay = price.extra_day_idr ?? Math.ceil(price.amount_idr / price.duration_days);
  return price.amount_idr + extra * perDay;
}

/** Tujuan setelah login hanya boleh path di situs ini (mencegah open redirect). */
export function safeReturnPath(value: string | null, fallback = '/'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback;
  if (/[\\\u0000-\u001f]/.test(value)) return fallback;
  return value;
}

/** Nama seri yang paling sering muncul, untuk pintasan di beranda. */
export function topSeries(names: (string | null)[], limit: number): string[] {
  const count = new Map<string, number>();
  for (const name of names) {
    const key = name?.trim();
    if (key) count.set(key, (count.get(key) ?? 0) + 1);
  }
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([name]) => name);
}

/**
 * Nomor HP ke format E.164 yang diminta database (+62812...). Menerima 0812..., 62812..., +62 812-xxx.
 * Mengembalikan null bila bukan nomor yang masuk akal; string kosong dianggap "tanpa nomor" oleh pemanggil.
 */
export function normalizePhone(input: string): string | null {
  let s = input.trim().replace(/[\s\-().]/g, '');
  if (s.startsWith('00')) s = `+${s.slice(2)}`;
  if (s.startsWith('0')) s = `+62${s.slice(1)}`;
  else if (s.startsWith('62')) s = `+${s}`;
  else if (!s.startsWith('+')) return null;
  return /^\+[1-9][0-9]{7,14}$/.test(s) ? s : null;
}
