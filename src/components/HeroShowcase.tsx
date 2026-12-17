'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { searchProducts } from '@/lib/api';
import { productPath } from '@/lib/seo';
import { formatRupiah } from '@/lib/format';
import { useLoad } from '@/lib/useLoad';
import { Photo } from './Photo';

const WIDE = '(min-width: 1200px)';

/** Tiga kostum terbaru berfoto, ditata seperti kipas di sisi kanan beranda (layar lebar saja). */
export function HeroShowcase() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Layar sempit tidak mengambil data sama sekali. Bila gagal, bagian ini cukup tidak tampil.
  const { data } = useLoad(() => (wide ? searchProducts({ limit: 8 }) : Promise.resolve([])), `sorotan:${wide}`);
  const picks = data?.filter((p) => p.cover_path).slice(0, 3);
  if (!wide || !picks || picks.length < 3) return null;

  return (
    <ul className="showcase" aria-label="Sorotan kostum terbaru">
      {picks.map((p) => (
        <li key={p.product_id}>
          <Link href={productPath(p.store_slug, p.product_slug)} data-tilt data-burst>
            <Photo path={p.cover_path} alt={p.title} eager />
            <span>
              <b>{p.title}</b>
              {p.price_idr ? <small>{formatRupiah(p.price_idr)}</small> : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
