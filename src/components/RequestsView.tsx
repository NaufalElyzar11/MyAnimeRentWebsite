'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { listMessages, listMyRequests } from '@/lib/api';
import { addDays } from '@/lib/dates';
import { formatDate, formatDateTime, formatRupiah } from '@/lib/format';
import { ApiError, callFunction } from '@/lib/supabase';
import type { MyRequest, RequestStatus } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useAuth } from './AuthProvider';
import { Breadcrumbs } from './Breadcrumbs';
import { Photo } from './Photo';
import { Reveal } from './Reveal';
import { EmptyState, ErrorState, Loading } from './States';

/** Label sama dengan aplikasi (models/rental_request.dart). */
const statusLabel: Record<RequestStatus, string> = {
  submitted: 'Menunggu toko',
  responded: 'Dibalas toko',
  accepted: 'Dikonfirmasi',
  declined: 'Ditolak',
  cancelled: 'Dibatalkan',
  expired: 'Kedaluwarsa',
};

const dates = (r: MyRequest) => `${formatDate(r.rent_start)} sampai ${formatDate(addDays(r.rent_end_exclusive, -1))}`;
const Badge = ({ status }: { status: RequestStatus }) => (
  // key: saat status berubah, labelnya muncul seperti stempel.
  <span key={status} className={`badge badge-${status}`}>{statusLabel[status]}</span>
);

export function RequestsView() {
  const id = useSearchParams().get('id');
  const { user, ready } = useAuth();
  if (!ready) return <Loading />;
  if (!user) {
    const back = id ? `/akun/permintaan/?id=${encodeURIComponent(id)}` : '/akun/permintaan/';
    return (
      <EmptyState title="Masuk untuk melihat permintaan Anda">
        <Link className="btn" href={`/masuk/?kembali=${encodeURIComponent(back)}`}>Masuk</Link>
      </EmptyState>
    );
  }
  // key berisi user id: data pribadi akun sebelumnya tidak pernah ikut tampil.
  return id ? <RequestDetail key={`${user.id}:${id}`} id={id} userId={user.id} /> : <RequestList key={user.id} userId={user.id} />;
}

function RequestList({ userId }: { userId: string }) {
  const { data, error, reload } = useLoad(() => listMyRequests(), `permintaan:${userId}`);
  return (
    <>
      <Breadcrumbs items={[{ label: 'Permintaan saya' }]} />
      <h1 className="page-title">Permintaan saya</h1>
      {error ? <ErrorState error={error} retry={reload} />
        : !data ? <Loading />
        : data.length === 0 ? (
          <EmptyState title="Belum ada permintaan sewa">
            <Link className="btn" href="/cari/">Cari kostum</Link>
          </EmptyState>
        ) : (
          <ul className="requests">
            {data.map((r, i) => (
              <Reveal as="li" key={r.id} index={i}>
                <Link href={`/akun/permintaan/?id=${r.id}`}>
                  <Photo path={r.cover_path} alt="" />
                  <div>
                    <h2>{r.product_title}</h2>
                    <p className="muted">{r.store_name}{r.size ? `, ukuran ${r.size}` : ''}</p>
                    <p>{dates(r)}</p>
                    <Badge status={r.status} />
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
    </>
  );
}

function RequestDetail({ id, userId }: { id: string; userId: string }) {
  const request = useLoad(async () => (await listMyRequests(id))[0] ?? null, `detail:${userId}:${id}`);
  const messages = useLoad(() => listMessages(id), `pesan:${userId}:${id}`);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const operation = useRef<{ payload: string; id: string } | null>(null);

  // Tanpa realtime dulu: muat ulang saat tab kembali aktif.
  const { reload: reloadRequest } = request;
  const { reload: reloadMessages } = messages;
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') {
        reloadRequest();
        reloadMessages();
      }
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [reloadRequest, reloadMessages]);

  /** operation_id yang sama dipakai saat mengulang aksi yang sama. */
  async function run(action: string, input: object) {
    const payload = JSON.stringify([action, input]);
    if (operation.current?.payload !== payload) operation.current = { payload, id: crypto.randomUUID() };
    setBusy(true);
    setFailure(null);
    try {
      await callFunction('rentals', action, { operation_id: operation.current.id, ...input });
      operation.current = null;
      return true;
    } catch (e) {
      setFailure((e as ApiError).message);
      return false;
    } finally {
      setBusy(false);
      reloadRequest();
      reloadMessages();
    }
  }

  if (request.error && !request.data) return <ErrorState error={request.error} retry={request.reload} />;
  if (request.data === undefined) return <Loading />;
  const r = request.data;
  if (r === null) {
    return (
      <EmptyState title="Permintaan tidak ditemukan">
        <Link className="btn" href="/akun/permintaan/">Lihat permintaan saya</Link>
      </EmptyState>
    );
  }
  const open = r.status === 'submitted' || r.status === 'responded';
  const canMessage = open || r.status === 'accepted';

  async function sendMessage(e: FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (body && (await run('post_message', { request_id: id, body }))) setText('');
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Permintaan saya', href: '/akun/permintaan/' }, { label: r.request_code }]} />
      <h1 className="page-title">{r.product_title}</h1>
      <div className="request-layout">
      <div className="panel">
      <Badge status={r.status} />
      <dl className="estimate">
        <div><dt>Kode</dt><dd>{r.request_code}</dd></div>
        <div><dt>Tanggal</dt><dd>{dates(r)}</dd></div>
        {r.size && <div><dt>Ukuran</dt><dd>{r.size}</dd></div>}
        <div><dt>Toko</dt><dd>{r.store_name}</dd></div>
        {r.order && <div><dt>Biaya sewa</dt><dd>{formatRupiah(r.order.total_rent_idr)}</dd></div>}
        {Boolean(r.order?.deposit_idr) && <div><dt>Deposit</dt><dd>{formatRupiah(r.order!.deposit_idr)}</dd></div>}
      </dl>
      {r.note && <p className="pre">Catatan Anda: {r.note}</p>}
      {r.status === 'accepted' && r.store_whatsapp && (
        <a className="btn btn-outline" href={`https://wa.me/${r.store_whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
          WhatsApp toko
        </a>
      )}

      {failure && <p className="notice notice-bad" role="alert">{failure}</p>}
      {open && (confirming ? (
        <div className="confirm">
          <p>Batalkan permintaan ini?</p>
          <button type="button" className="btn btn-danger" disabled={busy}
            onClick={async () => {
              await run('cancel_my_request', { request_id: id, expected_revision: r.revision });
              setConfirming(false);
            }}>
            Ya, batalkan
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setConfirming(false)}>Tidak jadi</button>
        </div>
      ) : (
        <button type="button" className="btn btn-quiet" onClick={() => setConfirming(true)}>Batalkan permintaan</button>
      ))}
      </div>

      <section className="panel" aria-labelledby="pesan">
        <h2 id="pesan">Pesan</h2>
        {messages.error && <ErrorState error={messages.error} retry={messages.reload} />}
        {messages.data?.length === 0 && <p className="muted">Belum ada pesan.</p>}
        <ol className="thread">
          {messages.data?.map((m) => (
            <li key={m.id} className={m.author_role === 'renter' ? 'mine' : ''}>
              <b>{m.author_role === 'renter' ? 'Anda' : r.store_name}</b>
              <p className="pre">{m.body}</p>
              <time dateTime={m.created_at}>{formatDateTime(m.created_at)}</time>
            </li>
          ))}
        </ol>
        {canMessage && (
          <form className="auth-form" onSubmit={sendMessage}>
            <label htmlFor="isi-pesan">Tulis pesan</label>
            <textarea id="isi-pesan" rows={3} maxLength={1000} required value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn" disabled={busy || !text.trim()}>Kirim pesan</button>
          </form>
        )}
      </section>
      </div>
    </>
  );
}
