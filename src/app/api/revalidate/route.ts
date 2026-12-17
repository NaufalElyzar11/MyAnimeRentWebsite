import { revalidateTag } from 'next/cache';
import { parseTags, secretMatches } from '@/lib/revalidate';

/**
 * Dipanggil worker Supabase setelah listing/toko berubah. Bukan untuk browser.
 * POST /api/revalidate/  header x-revalidate-secret: <REVALIDATE_SECRET>  body { "tags": ["store:<slug>", "catalog"] }
 *
 * Catatan: cache bawaan Next tersimpan per instance server. Di Cloud Run, jalankan max 1 instance
 * agar panggilan ini mengenai cache yang sama; di Cloudflare (OpenNext) cache-nya dibagi bersama.
 */
export const dynamic = 'force-dynamic';

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected || expected.length < 32) return json(503, { ok: false, error: 'NOT_CONFIGURED' });
  if (!secretMatches(req.headers.get('x-revalidate-secret'), expected)) return json(401, { ok: false, error: 'UNAUTHENTICATED' });

  const tags = parseTags(await req.json().catch(() => null));
  if (!tags) return json(422, { ok: false, error: 'VALIDATION_ERROR' });

  // expire 0: data lama tidak disajikan lagi (listing yang diarsipkan atau harga baru langsung berlaku).
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return json(200, { ok: true, revalidated: tags.length });
}
