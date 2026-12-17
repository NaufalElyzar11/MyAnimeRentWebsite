/** Kontrak revalidasi antara worker Supabase dan website (tanpa ketergantungan Next, agar bisa diuji). */

/** Jaring pengaman: halaman katalog dirender ulang paling lambat tiap 1 jam walau panggilan revalidasi gagal. */
export const REVALIDATE_SECONDS = 3600;

export const CATALOG_TAG = 'catalog';
export const storeTag = (slug: string) => `store:${slug}`;

/** Sama dengan aturan slug di database (supabase/migrations: stores.slug). */
const TAG = /^(catalog|store:[a-z0-9]+(-[a-z0-9]+)*)$/;
export const MAX_TAGS = 200;

/** Membaca body { tags: string[] }. Mengembalikan daftar tag unik yang sah, atau null bila body tidak sah. */
export function parseTags(body: unknown): string[] | null {
  const tags = (body as { tags?: unknown } | null)?.tags;
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > MAX_TAGS) return null;
  if (!tags.every((t) => typeof t === 'string' && t.length <= 80 && TAG.test(t))) return null;
  return [...new Set(tags as string[])];
}

/** Rahasia minimal 32 karakter; dibandingkan dengan waktu konstan. */
export function secretMatches(given: string | null, expected: string | undefined): boolean {
  if (!expected || expected.length < 32 || !given) return false;
  const a = new TextEncoder().encode(given);
  const b = new TextEncoder().encode(expected);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}
