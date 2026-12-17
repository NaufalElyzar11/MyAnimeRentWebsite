import Link from 'next/link';
import { storePath } from '@/lib/seo';
import type { StoreListItem } from '@/lib/types';

/** Inisial di atas gradasi merek, sama seperti avatar toko di aplikasi. */
export function StoreAvatar({ name, large }: { name: string; large?: boolean }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
  return <span className={large ? 'avatar avatar-lg' : 'avatar'} aria-hidden="true">{initials || '?'}</span>;
}

export function StoreCard({ store }: { store: StoreListItem }) {
  return (
    <Link className="store-card" href={storePath(store.slug)}>
      <StoreAvatar name={store.name} />
      <div>
        <h3>{store.name}</h3>
        <p>{store.city}, {store.product_count} kostum</p>
        {store.ships_intercity && <p>Bisa kirim antarkota</p>}
      </div>
    </Link>
  );
}
