'use client';

import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { listCities } from '@/lib/api';
import { SIZES } from '@/lib/options';
import { useLoad } from '@/lib/useLoad';

export function HeroSearch() {
  const router = useRouter();
  // Bila daftar kota gagal dimuat, pencarian tetap bisa dipakai tanpa filter kota.
  const cities = useLoad(listCities, 'kota');

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = new URLSearchParams();
    for (const [k, v] of new FormData(e.currentTarget)) {
      const value = String(v).trim();
      if (value) next.set(k, value);
    }
    router.push(next.size ? `/cari/?${next}` : '/cari/');
  }

  return (
    <form role="search" className="hero-search" onSubmit={submit} action="/cari/">
      <div>
        <label htmlFor="q">Karakter, anime, atau kostum</label>
        <input id="q" name="q" type="search" maxLength={100} placeholder="Contoh: Frieren" />
      </div>
      <div>
        <label htmlFor="hero-kota">Kota toko</label>
        <select id="hero-kota" name="kota">
          <option value="">Semua kota</option>
          {cities.data?.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="hero-ukuran">Ukuran</label>
        <select id="hero-ukuran" name="ukuran">
          <option value="">Semua</option>
          {SIZES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <button type="submit" className="btn">Cari kostum</button>
    </form>
  );
}
