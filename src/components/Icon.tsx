const paths = {
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm5 12 4 4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  pin: 'M12 21s-6.5-5.7-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21 12 21Zm0-8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  filter: 'M4 6h16M7 12h10M10 18h4',
  share: 'M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6',
} as const;

/** Gantungan baju dari logo; dipakai untuk keadaan memuat dan kosong. */
export function Hanger({ size = 56 }: { size?: number }) {
  return (
    <svg className="hanger" viewBox="0 0 64 48" width={size} height={size * 0.75} aria-hidden="true">
      <path d="M32 18v-3c4-1 5-4 4-6.5S31 5 28.5 9M32 18 7 36c-2 1.5-1 4 1.5 4h47c2.5 0 3.5-2.5 1.5-4Z"
        fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
