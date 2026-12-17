'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { getMyProfile, saveMyProfile } from '@/lib/api';
import { normalizePhone } from '@/lib/rules';
import { ApiError } from '@/lib/supabase';
import { useLoad } from '@/lib/useLoad';
import { AuthCard } from './AuthCard';
import { useAuth } from './AuthProvider';
import { ErrorState, Loading } from './States';

/** Profil sendiri: nama dan nomor HP. Nomor hanya dilihat toko bila penyewa mencentang izin saat mengajukan sewa. */
export function ProfileView() {
  const { user, ready } = useAuth();
  const profile = useLoad(() => (user ? getMyProfile(user.id) : Promise.resolve(null)), `profil:${user?.id ?? ''}`);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);

  // Isian diisi sekali dari server; edit pengguna tidak ditimpa saat data dimuat ulang.
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    if (profile.data !== undefined && !filled) {
      setName(profile.data?.display_name ?? '');
      setPhone(profile.data?.phone ?? '');
      setFilled(true);
    }
  }, [profile.data, filled]);

  if (!ready) return <Loading />;
  if (!user) {
    return (
      <AuthCard>
        <h1>Profil</h1>
        <p>Masuk dulu untuk mengubah profil.</p>
        <Link className="btn btn-wide" href="/masuk/?kembali=/akun/profil/">Masuk</Link>
      </AuthCard>
    );
  }
  if (profile.error) return <AuthCard><ErrorState error={profile.error} retry={profile.reload} /></AuthCard>;
  if (!filled) return <AuthCard><Loading /></AuthCard>;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = phone.trim();
    const e164 = trimmed ? normalizePhone(trimmed) : null;
    if (trimmed && !e164) {
      setMessage({ text: 'Nomor HP belum benar. Contoh: 0812 3456 7890.', bad: true });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await saveMyProfile(user!.id, { display_name: name.trim() || null, phone: e164 });
      setPhone(e164 ?? '');
      setMessage({ text: 'Profil tersimpan.' });
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : 'Belum tersimpan. Coba lagi.', bad: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard>
      <h1>Profil</h1>
      <p>Masuk sebagai <b>{user.email}</b>.</p>
      <form className="auth-form" onSubmit={submit}>
        <label htmlFor="nama">Nama</label>
        <input id="nama" value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        <label htmlFor="hp">Nomor HP (opsional)</label>
        <input id="hp" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" value={phone}
          onChange={(e) => setPhone(e.target.value)} aria-describedby="hp-info" />
        <p id="hp-info" className="muted small">
          Toko hanya melihat nomor ini bila Anda mencentang izinnya saat mengajukan sewa.
        </p>
        {message && <p className={message.bad ? 'notice notice-bad' : 'notice'} role={message.bad ? 'alert' : 'status'}>{message.text}</p>}
        <button className="btn btn-wide" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
      </form>
      <Link className="btn btn-outline btn-wide" href="/akun/atur-ulang/">Ganti kata sandi</Link>
      <Link className="btn btn-quiet" href="/masuk/">Kembali ke akun</Link>
    </AuthCard>
  );
}
