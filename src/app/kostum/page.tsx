import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductView } from '@/components/ProductView';
import { Loading } from '@/components/States';

// Shell detail live (PRD: /kostum?id=...). Halaman slug ber-HTML menyusul setelah spike build.
export const metadata: Metadata = { title: 'Detail kostum', robots: { index: false, follow: true } };

export default function Page() {
  return (
    <div className="wrap">
      <Suspense fallback={<Loading />}>
        <ProductView />
      </Suspense>
    </div>
  );
}
