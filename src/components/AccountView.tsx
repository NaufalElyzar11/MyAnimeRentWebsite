'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { safeReturnPath } from '@/lib/rules';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthProvider';
import { Loading } from './States';

const authMessages: Record<string, string> = {
  invalid_credentials: 'Email atau kata sandi salah.',
  email_not_confirmed: 'Email belum dikonfirmasi. Buka tautan di email pendaftaran.',
  user_already_exists: 'Email ini sudah terdaftar. Silakan masuk.',
  email_exists: 'Email ini sudah terdaftar. Silakan masuk.',
  weak_password: 'Kata sandi terlalu lemah. Gunakan minimal 8 karakter.',
  over_email_send_rate_limit: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
};

/** Dua kolom di desktop: penjelasan di kiri, formulir di kanan. */
function AuthCard({ children }: { children: ReactNode }) {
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

export function AccountView() {
  const router = useRouter();
  const returnParam = useSearchParams().get('kembali');
  const { user, ready } = useAuth();
  const [mode, setMode] = useState<'masuk' | 'daftar'>('masuk');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const redirected = useRef(false);

  // Setelah masuk, kembali ke halaman & pilihan semula.
  useEffect(() => {
    if (user && returnParam && !redirected.current) {
      redirected.current = true;
      router.replace(safeReturnPath(returnParam));
    }
  }, [user, returnParam, router]);

  if (!ready) return <Loading />;

  if (user) {
    return (
      <AuthCard>
        <h1>Akun</h1>
        <p>Masuk sebagai <b>{user.email}</b>. Akun ini sama dengan akun di aplikasi MyAnimeRent.</p>
        <Link className="btn btn-wide" href="/akun/permintaan/">Lihat permintaan saya</Link>
        <button type="button" className="btn btn-outline btn-wide"
          onClick={async () => { await supabase().auth.signOut({ scope: 'local' }); setMessage(null); }}>
          Keluar
        </button>
      </AuthCard>
    );
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email')).trim();
    const password = String(form.get('password'));
    setBusy(true);
    setMessage(null);
    try {
      const auth = supabase().auth;
      const { data, error } = mode === 'masuk'
        ? await auth.signInWithPassword({ email, password })
        : await auth.signUp({
            email,
            password,
            options: { data: { display_name: String(form.get('name')).trim() } },
          });
      if (error) {
        setMessage({ text: authMessages[error.code ?? ''] ?? 'Belum berhasil. Periksa isian dan koneksi lalu coba lagi.', bad: true });
      } else if (!data.session) {
        setMessage({ text: 'Akun dibuat. Buka tautan konfirmasi di email Anda, lalu masuk.' });
        setMode('masuk');
      }
    } catch {
      setMessage({ text: 'Server belum bisa dihubungi. Coba lagi.', bad: true });
    } finally {
      setBusy(false);
    }
  }

  const signup = mode === 'daftar';
  return (
    <AuthCard>
      <h1>{signup ? 'Buat akun' : 'Masuk'}</h1>
      <p>Pakai akun yang sama dengan aplikasi MyAnimeRent.</p>
      <form className="auth-form" onSubmit={submit}>
        {signup && (
          <>
            <label htmlFor="name">Nama</label>
            <input id="name" name="name" required maxLength={80} autoComplete="name" />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
        <label htmlFor="password">Kata sandi</label>
        <input id="password" name="password" type="password" required minLength={signup ? 8 : undefined}
          autoComplete={signup ? 'new-password' : 'current-password'} />
        {message && <p className={message.bad ? 'notice notice-bad' : 'notice'} role={message.bad ? 'alert' : 'status'}>{message.text}</p>}
        <button className="btn btn-wide" disabled={busy}>{busy ? 'Memproses…' : signup ? 'Buat akun' : 'Masuk'}</button>
      </form>
      <button type="button" className="btn btn-quiet" onClick={() => { setMode(signup ? 'masuk' : 'daftar'); setMessage(null); }}>
        {signup ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Buat akun'}
      </button>
    </AuthCard>
  );
}
