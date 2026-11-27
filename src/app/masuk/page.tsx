import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AccountView } from '@/components/AccountView';
import { Loading } from '@/components/States';

export const metadata: Metadata = { title: 'Akun', robots: { index: false } };

export default function Page() {
  return (
    <div className="wrap">
      <Suspense fallback={<Loading />}>
        <AccountView />
      </Suspense>
    </div>
  );
}
