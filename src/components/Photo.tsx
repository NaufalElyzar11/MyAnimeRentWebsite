'use client';

import { useState } from 'react';
import { imageUrl } from '@/lib/supabase';

/** Foto katalog dengan rasio tetap; bila gagal dimuat, tampil gantungan kosong. */
export function Photo({ path, alt, eager }: { path: string | null | undefined; alt: string; eager?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);
  const src = imageUrl(path);
  if (!src || failed === src) {
    return (
      <div className="photo photo-empty" role="img" aria-label={`${alt} (foto belum tersedia)`}>
        <svg viewBox="0 0 64 48" width="56" height="42" aria-hidden="true">
          <path d="M32 18v-3c4-1 5-4 4-6.5S31 5 28.5 9M32 18 7 36c-2 1.5-1 4 1.5 4h47c2.5 0 3.5-2.5 1.5-4Z"
            fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Foto belum tersedia</span>
      </div>
    );
  }
  return (
    <div className="photo">
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(src)} />
    </div>
  );
}
