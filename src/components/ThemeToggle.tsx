'use client';

/** Awalnya mengikuti sistem; pilihan pengguna disimpan di browser ini. */
/** `withLabel` dipakai di dalam menu HP, tempat tombol ikon saja kurang jelas. */
export function ThemeToggle({ withLabel }: { withLabel?: boolean }) {
  function toggle() {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('tema', root.dataset.theme);
    } catch {}
  }
  return (
    <button type="button" className={withLabel ? 'nav-theme' : 'icon-btn theme-btn'} onClick={toggle}
      aria-label="Ganti tema terang atau gelap">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
      </svg>
      {withLabel && <span>Ganti tema</span>}
    </button>
  );
}
