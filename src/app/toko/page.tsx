import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StoreView } from '@/components/StoreView';
import { Loading } from '@/components/States';

export const metadata: Metadata = { title: 'Toko rental' };

export default function Page() {
  return (
    <div className="wrap">
      <Suspense fallback={<Loading />}>
        <StoreView />
      </Suspense>
    </div>
  );
}
