import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export const isConfigured = Boolean(url && key);

let client: SupabaseClient | undefined;

export function supabase(): SupabaseClient {
  if (!isConfigured) throw new ApiError('NOT_CONFIGURED', 'Alamat server belum diisi. Lihat website/README.md.');
  client ??= createClient(url, key);
  return client;
}

/** Kode error mengikuti kontrak API (persiapan-website/03, bagian 8). */
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public reason?: string,
  ) {
    super(message);
  }
}

const messages: Record<string, string> = {
  UNAUTHENTICATED: 'Sesi Anda berakhir. Silakan masuk lagi.',
  FORBIDDEN: 'Anda tidak punya akses untuk tindakan ini.',
  NOT_FOUND: 'Data tidak ditemukan atau sudah tidak tersedia.',
  VALIDATION_ERROR: 'Ada isian yang belum benar. Periksa lalu coba lagi.',
  CONFLICT: 'Data sudah berubah. Muat ulang halaman lalu coba lagi.',
  RATE_LIMITED: 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
  TEMPORARILY_UNAVAILABLE: 'Server belum bisa dihubungi. Periksa koneksi lalu coba lagi.',
  INTERNAL: 'Terjadi gangguan di server. Coba lagi sebentar lagi.',
};

const sqlStates: Record<string, string> = {
  MR401: 'UNAUTHENTICATED',
  MR403: 'FORBIDDEN',
  MR404: 'NOT_FOUND',
  MR409: 'CONFLICT',
  MR422: 'VALIDATION_ERROR',
  MR429: 'RATE_LIMITED',
};

export const apiError = (code: string, reason?: string) =>
  new ApiError(code, messages[code] ?? messages.INTERNAL, reason);

type QueryResult<T> = { data: T | null; error: { code?: string } | null; status: number };

/** Membuka hasil query/RPC. Gangguan jaringan dibedakan dari "hasil kosong". */
export async function unwrap<T>(query: PromiseLike<QueryResult<T>>): Promise<T> {
  const { data, error, status } = await query;
  if (error) {
    const code = sqlStates[error.code ?? ''] ?? (status === 0 || status >= 502 ? 'TEMPORARILY_UNAVAILABLE' : 'INTERNAL');
    throw apiError(code);
  }
  return data as T;
}

/** Memanggil aksi Edge Function: body { action, ...input }, balasan { ok, data }. */
export async function callFunction<T>(name: string, action: string, input: object): Promise<T> {
  const { data, error } = await supabase().functions.invoke(name, { body: { action, ...input } });
  if (error) {
    const body = await (error as { context?: Response }).context?.json?.().catch(() => null);
    if (body?.error?.code) throw apiError(body.error.code, body.error.reason);
    throw apiError('TEMPORARILY_UNAVAILABLE');
  }
  if (!data?.ok) throw apiError('INTERNAL');
  return data.data as T;
}

export const imageUrl = (path: string | null | undefined) =>
  path && isConfigured ? supabase().storage.from('catalog').getPublicUrl(path).data.publicUrl : null;
