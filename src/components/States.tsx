import type { ReactNode } from 'react';
import type { ApiError } from '@/lib/supabase';
import { Hanger } from './Icon';

/** Gangguan selalu tampil berbeda dari "hasil kosong" (FR-17). */
export function ErrorState({ error, retry }: { error: ApiError; retry?: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <h2>Data belum bisa dimuat</h2>
      <p>{error.message}</p>
      {retry && error.code !== 'NOT_CONFIGURED' && (
        <button type="button" className="btn" onClick={retry}>Coba lagi</button>
      )}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="state">
      <Hanger />
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function GridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid" role="status" aria-label="Memuat katalog">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton-card">
          <div className="photo skeleton" />
          <div className="skeleton line" />
          <div className="skeleton line short" />
        </div>
      ))}
    </div>
  );
}

export const Loading = ({ label = 'Memuat' }: { label?: string }) => (
  <p className="loading" role="status">
    <Hanger size={32} />
    {label}…
  </p>
);
