import Link from 'next/link';
import { formatRupiah } from '@/lib/format';
import { productPath } from '@/lib/seo';
import type { ProductCard } from '@/lib/types';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { Reveal } from './Reveal';

export function CostumeCard({ item, index = 0 }: { item: ProductCard; index?: number }) {
  return (
    <Reveal as="article" className="card" index={index} data-tilt>
      <Link href={productPath(item.store_slug, item.product_slug)}>
        <Photo path={item.cover_path} alt={item.title} />
        <div className="card-body">
          {item.franchise_name && <p className="card-series">{item.franchise_name}</p>}
          <h3>{item.title}</h3>
          <p className="card-price">
            {item.price_idr && item.duration_days ? (
              <>
                <b>{formatRupiah(item.price_idr)}</b> <span>/ {item.duration_days} hari</span>
              </>
            ) : (
              <span>Harga belum dicantumkan</span>
            )}
          </p>
          {item.sizes.length ? (
            <ul className="tags" aria-label="Ukuran">
              {item.sizes.map((s) => <li key={s}>{s}</li>)}
            </ul>
          ) : (
            <p className="card-series">Tanyakan ukuran</p>
          )}
          <p className="card-place">
            <Icon name="pin" size={13} />
            <span>{item.store_name}, {item.city_name}</span>
          </p>
        </div>
      </Link>
    </Reveal>
  );
}
