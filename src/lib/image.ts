/** Alamat foto katalog yang bisa dipakai di server (pratinjau tautan butuh alamat penuh). */
export function imageUrlFor(path: string | null | undefined): string | null {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/+$/, '');
  if (!path || !base) return null;
  return `${base}/storage/v1/object/public/catalog/${path.split('/').map(encodeURIComponent).join('/')}`;
}
