'use client';

import { useEffect } from 'react';
import { burst, motionOk } from '@/lib/motion';

const BURST = '[data-burst], .btn:not(.btn-outline):not(.btn-quiet):not(.btn-danger)';

/**
 * Efek interaksi dipasang sekali untuk seluruh halaman, cukup lewat atribut:
 * data-burst (ledakan saat diklik), data-tilt (kartu miring mengikuti kursor),
 * data-zoom (perbesar foto di titik kursor), data-parallax (lapisan bergeser halus).
 */
export function MotionEffects() {
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let tilted: HTMLElement | null = null;

    const click = (e: MouseEvent) => {
      const target = (e.target as Element).closest?.<HTMLElement>(BURST);
      if (!target) return;
      // Klik dari keyboard tidak punya koordinat: pakai tengah elemen.
      const box = target.getBoundingClientRect();
      const fromKeyboard = e.clientX === 0 && e.clientY === 0;
      burst(fromKeyboard ? box.left + box.width / 2 : e.clientX, fromKeyboard ? box.top + box.height / 2 : e.clientY);
    };

    const release = () => {
      tilted?.style.removeProperty('--rx');
      tilted?.style.removeProperty('--ry');
      tilted = null;
    };

    const move = (e: PointerEvent) => {
      if (!finePointer.matches || !motionOk()) return;
      const target = e.target as Element;
      const at = (el: Element) => {
        const box = el.getBoundingClientRect();
        return { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
      };
      const card = target.closest?.<HTMLElement>('[data-tilt]') ?? null;
      if (card !== tilted) release();
      if (card) {
        const { x, y } = at(card);
        tilted = card;
        card.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
        card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      }
      const zoom = target.closest?.<HTMLElement>('[data-zoom]');
      if (zoom) {
        const { x, y } = at(zoom);
        zoom.style.setProperty('--zx', `${(x * 100).toFixed(1)}%`);
        zoom.style.setProperty('--zy', `${(y * 100).toFixed(1)}%`);
      }
      const layer = target.closest?.<HTMLElement>('[data-parallax]');
      if (layer) {
        const { x, y } = at(layer);
        layer.style.setProperty('--px', (x - 0.5).toFixed(3));
        layer.style.setProperty('--py', (y - 0.5).toFixed(3));
      }
    };

    const scroll = () => document.documentElement.toggleAttribute('data-scrolled', window.scrollY > 8);
    scroll();

    document.addEventListener('click', click, true);
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', release);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      document.removeEventListener('click', click, true);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', release);
      window.removeEventListener('scroll', scroll);
    };
  }, []);
  return null;
}
