import type { Metadata } from 'next';
import { ResetPasswordView } from '@/components/ResetPasswordView';

export const metadata: Metadata = { title: 'Kata sandi baru', robots: { index: false } };

export default function Page() {
  return (
    <div className="wrap">
      <ResetPasswordView />
    </div>
  );
}
