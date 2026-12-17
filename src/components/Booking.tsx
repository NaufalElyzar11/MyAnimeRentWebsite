'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { getAvailability, getMyProfile } from '@/lib/api';
import { addDays, daysBetween, isDateKey, monthOf } from '@/lib/dates';
import { formatDate, formatRupiah, updatedAgo } from '@/lib/format';
import { burst, motionOk, useCountUp } from '@/lib/motion';
import { estimateRent } from '@/lib/rules';
import { ApiError, callFunction } from '@/lib/supabase';
import type { ProductDetail } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useAuth } from './AuthProvider';
import { DateCalendar } from './DateCalendar';
import { ErrorState, Loading } from './States';

const MAX_DAYS = 60;

type Initial = { size: string | null; start: string | null; last: string | null };

/** Total bergulir saat berubah; pembaca layar langsung mendapat angka akhirnya. */
function Amount({ value }: { value: number }) {
  const shown = useCountUp(value);
  return (
    <>
      <span aria-hidden="true">{formatRupiah(shown)}</span>
      <span className="sr-only">{formatRupiah(value)}</span>
    </>
  );
}

/** Momen terbesar di web: ledakan + ドン! saat permintaan terkirim. */
function SentCard({ requestId, code }: { requestId: string; code: string }) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: motionOk() ? 'smooth' : 'auto' });
    // Tunggu gulir selesai agar ledakan muncul tepat di kartu.
    const timer = window.setTimeout(() => {
      const box = el.getBoundingClientRect();
      burst(box.left + box.width / 2, box.top + box.height / 3, true);
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div ref={card} className="sent" role="status">
      <span className="sent-sfx" aria-hidden="true">ドン!</span>
      <h3>Permintaan terkirim</h3>
      <p>Kode <b>{code}</b>. Tanggal belum terkunci sampai toko mengonfirmasi.</p>
      <Link className="btn" href={`/akun/permintaan/?id=${requestId}`}>Lihat permintaan</Link>
    </div>
  );
}

export function Booking({ product, initial }: { product: ProductDetail; initial: Initial }) {
  const { user, ready } = useAuth();
  const [variantId, setVariantId] = useState(
    product.variants.find((v) => v.id === initial.size)?.id ?? product.variants[0]?.id ?? null,
  );
  const validStart = isDateKey(initial.start) ? initial.start : null;
  const [start, setStart] = useState<string | null>(validStart);
  const packageDays = Math.min(Math.max(product.price?.duration_days ?? 1, 1), MAX_DAYS);
  // Klik kalender menentukan tanggal mulai; lama sewa diatur terpisah agar tidak membingungkan.
  const [length, setLength] = useState(() => {
    if (!validStart || !isDateKey(initial.last)) return packageDays;
    const n = daysBetween(validStart, initial.last) + 1;
    return n >= 1 && n <= MAX_DAYS ? n : packageDays;
  });
  const last = start ? addDays(start, length - 1) : null;
  const [month, setMonth] = useState<string | null>(validStart ? monthOf(validStart) : null);
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState<{ request_id: string; request_code: string } | null>(null);
  /** Kunci yang sama dipakai ulang saat retry isian yang sama, agar tidak jadi permintaan ganda. */
  const idempotency = useRef<{ payload: string; key: string } | null>(null);

  const endExclusive = last ? addDays(last, 1) : null;
  const availability = useLoad(
    () => getAvailability(product.id, start ?? undefined, endExclusive ?? undefined),
    `jadwal:${product.id}:${start}:${last}`,
  );
  // Hanya untuk mengingatkan bila izin dicentang tetapi nomor HP belum diisi.
  const profile = useLoad(() => (user ? getMyProfile(user.id) : Promise.resolve(null)), `profil:${user?.id ?? ''}`);
  // Kalender tetap tampil memakai jadwal terakhir selagi tanggal pilihan dicek ulang.
  const [schedule, setSchedule] = useState(availability.data);
  useEffect(() => {
    if (availability.data) setSchedule(availability.data);
  }, [availability.data]);

  if (!schedule) {
    return (
      <section id="kotak-sewa" className="booking" aria-label="Cek tanggal">
        {availability.error ? <ErrorState error={availability.error} retry={availability.reload} />
          : availability.data === null ? <p>Listing ini sudah tidak menerima permintaan.</p>
          : <Loading label="Memuat jadwal" />}
      </section>
    );
  }

  const variant = schedule.variants.find((v) => v.variant_id === variantId);
  const checked = availability.data?.variants.find((v) => v.variant_id === variantId);
  const today = schedule.today;
  const days = start && endExclusive ? daysBetween(start, endExclusive) : 0;
  const past = Boolean(start && start < today);
  const calendarOn = schedule.calendar_active;
  const status = start && !past ? checked?.status ?? null : null;
  const checking = Boolean(start && !past && availability.loading);
  const blocked = (calendarOn && status === 'booked') || status === 'not_rentable';
  const canSend = Boolean(variantId && start && !past && !blocked && !checking && !availability.error);

  function change(apply: () => void) {
    setFailure(null);
    setSent(null);
    apply();
  }
  const pick = (day: string) => change(() => setStart(day));

  const query = new URLSearchParams({ id: product.id });
  if (variantId) query.set('ukuran', variantId);
  if (start && last) {
    query.set('mulai', start);
    query.set('sampai', last);
  }
  const loginHref = `/masuk/?kembali=${encodeURIComponent(`/kostum/?${query}`)}`;

  async function send() {
    if (!canSend || sending) return;
    const payload = {
      product_id: product.id,
      variant_id: variantId,
      rent_start: start,
      rent_end_exclusive: endExclusive,
      note: note.trim() || null,
      contact_consent: consent,
      source: 'web',
    };
    const fingerprint = JSON.stringify([user?.id, payload]);
    if (idempotency.current?.payload !== fingerprint) {
      idempotency.current = { payload: fingerprint, key: crypto.randomUUID() };
    }
    setSending(true);
    setFailure(null);
    try {
      setSent(await callFunction('rentals', 'create_request', {
        idempotency_key: idempotency.current.key,
        ...payload,
      }));
    } catch (e) {
      const error = e as ApiError;
      setFailure(error.code === 'TEMPORARILY_UNAVAILABLE'
        ? 'Belum ada balasan dari server. Tekan kirim sekali lagi; permintaan tidak akan tercatat dua kali.'
        : error.message);
    } finally {
      setSending(false);
    }
  }

  const waText = [
    `Halo ${product.store.name}, saya ingin tanya sewa "${product.title}"`,
    variant && `ukuran ${variant.size}`,
    start && last && `tanggal ${formatDate(start)} sampai ${formatDate(last)}`,
    sent && `(kode permintaan ${sent.request_code})`,
  ].filter(Boolean).join(', ');
  const waHref = product.store.whatsapp
    ? `https://wa.me/${product.store.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(waText)}`
    : null;

  return (
    <section id="kotak-sewa" className="booking" aria-labelledby="cek-tanggal">
      <h2 id="cek-tanggal">Cek tanggal</h2>
      {product.variants.length > 0 ? (
        <fieldset className="sizes">
          <legend>Ukuran</legend>
          <div className="pills">
          {product.variants.map((v) => (
            <label key={v.id} data-burst>
              <input type="radio" name="ukuran" checked={v.id === variantId}
                onChange={() => { setVariantId(v.id); setSent(null); setFailure(null); }} />
              <span>{v.size}</span>
            </label>
          ))}
          </div>
        </fieldset>
      ) : (
        <p>Belum ada ukuran yang bisa dipilih.</p>
      )}

      {!calendarOn && (
        <p className="notice">Toko ini belum memakai kalender. Pilih tanggal, lalu tanyakan ketersediaannya lewat permintaan.</p>
      )}

      <DateCalendar month={month ?? monthOf(today)} onMonth={setMonth} min={today}
        maxExclusive={schedule.to_exclusive} busy={calendarOn ? variant?.busy ?? [] : []}
        start={start} last={last} onPick={pick} />

      {calendarOn && schedule.calendar_updated_at && (
        <p className="muted small">Kalender toko diperbarui {updatedAgo(schedule.calendar_updated_at)}.</p>
      )}

      <div aria-live="polite">
        {!start && <p className="muted">Pilih tanggal mulai sewa.</p>}
        {start && last && (
          <>
            <div className="duration" role="group" aria-label="Lama sewa">
              <span>Lama sewa</span>
              <button type="button" className="icon-btn" aria-label="Kurangi satu hari" disabled={length <= 1}
                onClick={() => change(() => setLength(length - 1))}>−</button>
              <b key={length} className="bump">{length} hari</b>
              <button type="button" className="icon-btn" aria-label="Tambah satu hari" disabled={length >= MAX_DAYS}
                onClick={() => change(() => setLength(length + 1))}>+</button>
            </div>
            <p className="range"><b>{formatDate(start)}</b> sampai <b>{formatDate(last)}</b></p>
          </>
        )}
        {past && <p className="notice notice-bad">Tanggal itu sudah lewat. Pilih tanggal lain.</p>}
        {checking && <Loading label="Mengecek tanggal" />}
        {!checking && availability.error && <ErrorState error={availability.error} retry={availability.reload} />}
        {!checking && calendarOn && status === 'booked' && (
          <p className="notice notice-bad">
            <b>Sudah dipesan.</b> Ukuran ini tidak tersedia untuk rentang itu, termasuk hari persiapan dan laundry. Pilih tanggal atau ukuran lain.
          </p>
        )}
        {!checking && calendarOn && status === 'no_schedule' && (
          <p className="notice">
            <b>Belum ada jadwal tercatat.</b> Toko tetap perlu mengonfirmasi sebelum tanggal ini menjadi milik Anda.
          </p>
        )}
        {status === 'not_rentable' && <p className="notice notice-bad">Ukuran ini sedang tidak disewakan.</p>}
      </div>

      {product.price && days > 0 && !blocked && (
        <dl className="estimate">
          <div><dt>Perkiraan sewa {days} hari</dt><dd><Amount value={estimateRent(product.price, days)} /></dd></div>
          {Boolean(product.price.deposit_idr) && (
            <div><dt>Deposit, terpisah</dt><dd>{formatRupiah(product.price.deposit_idr!)}</dd></div>
          )}
        </dl>
      )}

      {sent ? (
        <SentCard requestId={sent.request_id} code={sent.request_code} />
      ) : user ? (
        <form className="request-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label htmlFor="catatan">Catatan untuk toko (opsional)</label>
          <textarea id="catatan" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          <label className="check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            Toko boleh melihat nomor HP di profil saya
          </label>
          {consent && profile.data !== undefined && !profile.data?.phone && (
            <p className="notice" role="status">
              Nomor HP Anda belum diisi, jadi toko belum bisa menghubungi. <Link href="/akun/profil/" target="_blank" rel="noopener">Isi nomor HP (tab baru)</Link>
            </p>
          )}
          {failure && <p className="notice notice-bad" role="alert">{failure}</p>}
          <button className="btn btn-wide" type="submit" disabled={!canSend || sending}>
            {sending ? 'Mengirim…' : 'Ajukan sewa'}
          </button>
          <p className="muted small">Permintaan belum memesan tanggal. Pembayaran dilakukan langsung ke toko setelah disepakati.</p>
        </form>
      ) : (
        ready && <Link className="btn btn-wide" href={loginHref}>Masuk untuk ajukan sewa</Link>
      )}

      {waHref && (
        <a className="btn btn-outline btn-wide" href={waHref} target="_blank" rel="noopener noreferrer"
          onClick={() => {
            // Hanya dihitung sebagai klik, bukan pesanan. Kegagalan tidak menahan tautan.
            callFunction('events', 'record', { type: 'contact_click', product_id: product.id, source: 'web' }).catch(() => {});
          }}>
          Tanya lewat WhatsApp toko
        </a>
      )}
    </section>
  );
}
