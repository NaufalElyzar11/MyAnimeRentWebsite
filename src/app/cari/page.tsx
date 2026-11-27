import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SearchView } from '@/components/SearchView';
import { Loading } from '@/components/States';

export const metadata: Metadata = { title: 'Cari kostum', robots: { index: false, follow: true } };

export default function Page() {
  return (
    <div className="wrap">
      <Suspense fallback={<Loading />}>
        <SearchView />
      </Suspense>
    </div>
  );
}
