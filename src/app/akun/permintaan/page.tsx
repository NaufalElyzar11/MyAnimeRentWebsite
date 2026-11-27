import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RequestsView } from '@/components/RequestsView';
import { Loading } from '@/components/States';

export const metadata: Metadata = { title: 'Permintaan saya', robots: { index: false } };

export default function Page() {
  return (
    <div className="wrap">
      <Suspense fallback={<Loading />}>
        <RequestsView />
      </Suspense>
    </div>
  );
}
