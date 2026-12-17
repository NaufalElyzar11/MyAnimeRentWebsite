'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, type FormEvent } from 'react';
import { listCities, PAGE_SIZE, searchProducts } from '@/lib/api';
import { formatRupiah } from '@/lib/format';
import { SIZES } from '@/lib/options';
import { useLoad } from '@/lib/useLoad';
import { Breadcrumbs } from './Breadcrumbs';
import { CostumeCard } from './CostumeCard';
import { Icon } from './Icon';
import { EmptyState, ErrorState, GridSkeleton } from './States';

const MAX_OFFSET = 480; // batas p_offset di search_products

export function SearchView() {
  const router = useRouter();
  const params = useSearchParams();
  // Semua filter hidup di URL: refresh, tombol kembali, dan tautan yang dibagikan tetap sama.
  const q = params.get('q') ?? '';
  const city = params.get('kota') ?? '';
  const size = params.get('ukuran') ?? '';
  const maxRaw = Number(params.get('harga') ?? '');
  const maxPrice = Number.isSafeInteger(maxRaw) && maxRaw > 0 ? maxRaw : undefined;
  const shipping = params.get('kirim') === '1';
  const page = Math.min(Math.max(Math.trunc(Number(params.get('hal'))) || 1, 1), MAX_OFFSET / PAGE_SIZE + 1);
  const panel = useRef<HTMLDialogElement>(null);

  const cities = useLoad(listCities, 'kota');
  const results = useLoad(
    () => searchProducts({ q, city, size, maxPrice, shipping, offset: (page - 1) * PAGE_SIZE }),
    JSON.stringify([q, city, size, maxPrice, shipping, page]),
  );

  // Bila layar melebar saat lembar filter terbuka, tutup agar kembali jadi sidebar.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const close = () => wide.matches && panel.current?.close();
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, []);

  function go(changes: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    next.delete('hal');
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.push(next.size ? `/cari/?${next}` : '/cari/', { scroll: false });
  }

  function applyFilters(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (k: string) => String(form.get(k) ?? '').trim();
    panel.current?.close();
    go({ kota: value('kota'), ukuran: value('ukuran'), harga: value('harga'), kirim: value('kirim') });
  }

  const cityName = cities.data?.find((c) => c.code === city)?.name ?? city;
  type ActiveFilter = { label: string; remove: Record<string, string> };
  const candidates: (ActiveFilter | false)[] = [
    city !== '' && { label: cityName, remove: { kota: '' } },
    size !== '' && { label: `Ukuran ${size}`, remove: { ukuran: '' } },
    maxPrice !== undefined && { label: `Maks. ${formatRupiah(maxPrice)}`, remove: { harga: '' } },
    shipping && { label: 'Termasuk bisa kirim', remove: { kirim: '' } },
  ];
  const active = candidates.filter((f): f is ActiveFilter => f !== false);
  const clearAll = () => {
    panel.current?.close();
    go({ kota: '', ukuran: '', harga: '', kirim: '' });
  };

  const items = results.data;
  // Server tidak mengirim jumlah total; angka hanya ditampilkan bila halaman ini memang semuanya.
  const total = items && page === 1 && items.length < PAGE_SIZE ? items.length : null;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Katalog' }]} />
      <div className="page-head">
        <h1>{q ? `Hasil untuk “${q}”` : 'Katalog kostum'}</h1>
        {Boolean(total) && <p>{total} kostum ditemukan</p>}
      </div>
      <div className="catalog">
        <dialog id="filter" ref={panel} className="filter-panel" aria-label="Filter katalog"
          onClick={(e) => e.target === e.currentTarget && panel.current?.close()}>
          <form className="filters" onSubmit={applyFilters}
            key={`${city}|${size}|${maxPrice}|${shipping}|${cities.data?.length}`}>
            <div className="filter-head">
              <h2>Filter</h2>
              <button type="button" className="icon-btn filter-close" aria-label="Tutup filter"
                onClick={() => panel.current?.close()}>
                <Icon name="close" />
              </button>
            </div>
            <label htmlFor="kota">Kota toko</label>
            <select id="kota" name="kota" defaultValue={city}>
              <option value="">Semua kota</option>
              {cities.data?.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
            <label className="check">
              <input type="checkbox" name="kirim" value="1" defaultChecked={shipping} />
              Sertakan toko luar kota yang bisa kirim
            </label>
            <fieldset>
              <legend>Ukuran</legend>
              <div className="pills">
                {['', ...SIZES].map((s) => (
                  <label key={s || 'semua'} data-burst>
                    <input type="radio" name="ukuran" value={s} defaultChecked={s === size} />
                    <span>{s || 'Semua'}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor="harga">Harga paket maksimal (Rp)</label>
            <input id="harga" name="harga" type="number" min="1" step="1" inputMode="numeric" defaultValue={maxPrice ?? ''} />
            <p className="muted small">Lama paket tiap toko bisa berbeda. Cek jumlah hari di kartu.</p>
            <button type="submit" className="btn">Terapkan filter</button>
            {active.length > 0 && (
              <button type="button" className="btn btn-quiet" onClick={clearAll}>Hapus semua filter</button>
            )}
          </form>
        </dialog>

        <section aria-label="Hasil pencarian" aria-busy={results.loading}>
          <div className="toolbar">
            <button type="button" className="btn btn-outline filter-toggle" aria-haspopup="dialog"
              onClick={() => panel.current?.showModal()}>
              <Icon name="filter" size={18} /> Filter
              {active.length > 0 && <span className="count">{active.length}</span>}
            </button>
            {active.map((f) => (
              <button key={f.label} type="button" className="chip chip-active" data-burst onClick={() => go(f.remove)}
                aria-label={`Hapus filter ${f.label}`}>
                {f.label} <Icon name="close" size={14} />
              </button>
            ))}
          </div>
          {results.error ? (
            <ErrorState error={results.error} retry={results.reload} />
          ) : !items ? (
            <GridSkeleton count={8} />
          ) : items.length === 0 ? (
            <EmptyState title="Tidak ada kostum yang cocok">
              <p>{active.length ? 'Coba hapus sebagian filter.' : 'Coba ejaan lain, nama anime, atau nama karakternya saja.'}</p>
              <button type="button" className="btn" onClick={() => router.push('/cari/')}>Lihat semua kostum</button>
            </EmptyState>
          ) : (
            <div className="grid">{items.map((item, i) => <CostumeCard key={item.product_id} item={item} index={i} />)}</div>
          )}
          {items && (page > 1 || items.length === PAGE_SIZE) && (
            <nav className="pager" aria-label="Halaman hasil">
              <button type="button" className="btn btn-outline" disabled={page === 1} onClick={() => go({ hal: String(page - 1) })}>
                Sebelumnya
              </button>
              <span>Halaman {page}</span>
              <button type="button" className="btn btn-outline"
                disabled={items.length < PAGE_SIZE || page * PAGE_SIZE > MAX_OFFSET}
                onClick={() => go({ hal: String(page + 1) })}>
                Berikutnya
              </button>
            </nav>
          )}
        </section>
      </div>
    </>
  );
}
