'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { AuthCard } from './AuthCard';
import { useAuth } from './AuthProvider';
import { Loading } from './States';

/** Tujuan tautan di email "lupa kata sandi", sekaligus untuk ganti kata sandi dari profil. */
export function ResetPasswordView() {
  const { user, ready } = useAuth();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!ready) return <Loading />;

  if (!user) {
    return (
      <AuthCard>
        <h1>Tautan tidak berlaku</h1>
        <p>Tautan atur ulang kata sandi sudah dipakai atau kedaluwarsa. Minta tautan baru dari halaman masuk.</p>
        <Link className="btn btn-wide" href="/masuk/">Ke halaman masuk</Link>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard>
        <h1>Kata sandi diperbarui</h1>
        <p className="notice" role="status">Gunakan kata sandi baru saat masuk berikutnya, di web maupun aplikasi.</p>
        <Link className="btn btn-wide" href="/masuk/">Ke akun saya</Link>
      </AuthCard>
    );
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get('password'));
    if (password !== String(form.get('again'))) {
      setMessage('Kedua kata sandi belum sama.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const { error } = await supabase().auth.updateUser({ password });
      if (!error) setDone(true);
      else if (error.code === 'same_password') setMessage('Kata sandi baru harus berbeda dari yang lama.');
      else if (error.code === 'weak_password') setMessage('Kata sandi terlalu lemah. Gunakan minimal 8 karakter.');
      else setMessage('Belum berhasil. Minta tautan baru bila tautan sudah lama, lalu coba lagi.');
    } catch {
      setMessage('Server belum bisa dihubungi. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard>
      <h1>Kata sandi baru</h1>
      <p>Untuk akun <b>{user.email}</b>.</p>
      <form className="auth-form" onSubmit={submit}>
        <label htmlFor="password">Kata sandi baru</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        <label htmlFor="again">Ulangi kata sandi baru</label>
        <input id="again" name="again" type="password" required minLength={8} autoComplete="new-password" />
        {message && <p className="notice notice-bad" role="alert">{message}</p>}
        <button className="btn btn-wide" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan kata sandi'}</button>
      </form>
    </AuthCard>
  );
}
