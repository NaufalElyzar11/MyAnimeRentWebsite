import type { ReactNode } from 'react';

/** Dipasang ulang tiap pindah halaman, jadi halaman baru muncul dengan halus. */
export default function Template({ children }: { children: ReactNode }) {
  // Hanya opacity: transform di sini akan mengganggu elemen sticky dan fixed.
  return <div className="page-enter">{children}</div>;
}
