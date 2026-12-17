'use client';

import { useEffect, useRef, useState } from 'react';

/** Semua efek berbasis skrip mati bila pengguna memilih "kurangi animasi". */
export const motionOk = () =>
  typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const COLORS = ['var(--pink)', 'var(--purple)', 'var(--yellow)'];

/** Ledakan garis + kilau, versi web dari Sakuga.burst di aplikasi. Murni hiasan. */
export function burst(x: number, y: number, big = false) {
  if (!motionOk()) return;
  const root = document.createElement('span');
  root.className = big ? 'burst burst-big' : 'burst';
  root.setAttribute('aria-hidden', 'true');
  root.style.left = `${x}px`;
  root.style.top = `${y}px`;
  const add = (className: string, angle: number, distance: number, color: string) => {
    const piece = document.createElement('i');
    piece.className = className;
    piece.style.setProperty('--a', `${angle}deg`);
    piece.style.setProperty('--d', `${distance}px`);
    piece.style.setProperty('--c', color);
    root.appendChild(piece);
  };
  add('burst-ring', 0, 0, COLORS[0]);
  const lines = big ? 16 : 9;
  for (let i = 0; i < lines; i++) {
    add('burst-line', (360 / lines) * i + Math.random() * 14, (big ? 70 : 30) + Math.random() * (big ? 50 : 16), COLORS[i % 3]);
  }
  for (let i = 0; i < (big ? 10 : 3); i++) {
    add('burst-star', Math.random() * 360, (big ? 60 : 24) + Math.random() * (big ? 90 : 26), COLORS[(i + 2) % 3]);
  }
  document.body.appendChild(root);
  window.setTimeout(() => root.remove(), big ? 900 : 600);
}

/** Menandai elemen begitu masuk layar, sekali saja. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }
    const watcher = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setShown(true);
        watcher.disconnect();
      }
    });
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);
  return { ref, shown };
}

/** Angka bergulir dari nilai lama ke nilai baru. */
export function useCountUp(value: number, ms = 450) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current;
    if (from === value || !motionOk()) {
      current.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const k = Math.min(1, Math.max(0, (now - start) / ms));
      current.current = Math.round(from + (value - from) * (1 - (1 - k) ** 3));
      setShown(current.current);
      if (k < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return shown;
}
