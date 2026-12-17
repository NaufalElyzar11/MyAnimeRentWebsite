import type { ReactNode } from 'react';

/** Dua kolom di desktop: penjelasan di kiri, formulir di kanan. */
export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-aside">
        <h2>Satu akun untuk web dan aplikasi</h2>
        <ul>
          <li>Ajukan sewa dari halaman kostum.</li>
          <li>Balas pertanyaan toko di halaman permintaan.</li>
          <li>Pantau status: menunggu, dibalas, atau dikonfirmasi.</li>
        </ul>
      </div>
      <div className="auth-main">{children}</div>
    </div>
  );
}
