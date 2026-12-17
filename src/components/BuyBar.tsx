'use client';

import { useEffect, useState } from 'react';
import { formatRupiah } from '@/lib/format';
import type { Price } from '@/lib/types';

/** Hanya di layar kecil: harga + pintasan ke cek tanggal, hilang saat kotaknya sudah terlihat. */
export function BuyBar({ price }: { price: Price | null }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById('kotak-sewa');
    if (!target) return;
    const watch = () => {
      const box = target.getBoundingClientRect();
      // Sembunyi saat kotak sewa mengisi layar atau sudah terlewati.
      setHidden(box.top < window.innerHeight * 0.65);
    };
    watch();
    window.addEventListener('scroll', watch, { passive: true });
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('scroll', watch);
      window.removeEventListener('resize', watch);
    };
  }, []);

  return (
    <div className="buybar" data-off={hidden}>
      <p>
        {price ? (
          <>
            <b>{formatRupiah(price.amount_idr)}</b>
            <span>per {price.duration_days} hari</span>
          </>
        ) : (
          <span>Harga belum dicantumkan</span>
        )}
      </p>
      <a className="btn" href="#kotak-sewa">Cek tanggal</a>
    </div>
  );
}
