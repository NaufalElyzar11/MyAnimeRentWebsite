import type { Metadata } from 'next';
import { ProfileView } from '@/components/ProfileView';

export const metadata: Metadata = { title: 'Profil', robots: { index: false } };

export default function Page() {
  return (
    <div className="wrap">
      <ProfileView />
    </div>
  );
}
