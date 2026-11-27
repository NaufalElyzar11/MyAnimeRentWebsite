'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { FormEvent } from 'react';
import { Icon } from './Icon';

/** Kotak pencarian di header. Di katalog, filter yang sedang aktif dipertahankan. */
export function HeaderSearch() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const inCatalog = path.startsWith('/cari');
  const initial = inCatalog ? params.get('q') ?? '' : '';

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    const next = new URLSearchParams(inCatalog ? params.toString() : '');
    next.delete('hal');
    if (q) next.set('q', q);
    else next.delete('q');
    router.push(next.size ? `/cari/?${next}` : '/cari/');
  }

  return (
    <form role="search" className="searchbar" onSubmit={submit} action="/cari/">
      <Icon name="search" size={18} />
      <label htmlFor="cari-header" className="sr-only">Karakter, anime, atau nama kostum</label>
      <input key={initial} id="cari-header" name="q" type="search" defaultValue={initial} maxLength={100}
        placeholder="Cari kostum" />
      <button type="submit" className="btn">Cari</button>
    </form>
  );
}
