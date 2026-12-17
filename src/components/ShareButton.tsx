'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

/** Membagikan halaman lewat menu bagikan perangkat, atau menyalin tautannya. */
export function ShareButton({ title, text, path, className = 'btn btn-outline' }: {
  title: string;
  text: string;
  path: string;
  className?: string;
}) {
  const [label, setLabel] = useState<string | null>(null);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const say = (text: string) => {
    setLabel(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLabel(null), 2600);
  };

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      say('Tautan disalin');
    } catch {
      say('Salin dari kolom alamat browser');
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={share}>
        <Icon name="share" size={18} /> Bagikan
      </button>
      <span className="share-note" role="status">{label}</span>
    </>
  );
}
