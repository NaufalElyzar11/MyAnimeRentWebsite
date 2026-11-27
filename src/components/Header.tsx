'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';
import { Icon } from './Icon';
import { HeaderSearch } from './SearchForm';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { href: '/cari/', label: 'Katalog' },
  { href: '/toko/', label: 'Toko rental' },
  { href: '/akun/permintaan/', label: 'Permintaan saya' },
];

export function Header() {
  const path = usePathname();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);

  return (
    <header className="header" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap header-row">
        <Link href="/" className="brand">
          <img src="/logo-mark.png" alt="" width={66} height={36} />
          <span>
            My<b>Anime</b>Rent
          </span>
        </Link>
        {/* Beranda punya pencarian besar sendiri di bagian atas. */}
        {path !== '/' && (
          <div className="header-search">
            <Suspense fallback={null}>
              <HeaderSearch />
            </Suspense>
          </div>
        )}
        <div className="header-actions">
          <ThemeToggle />
          {ready &&
            (user ? (
              <Link className="btn btn-outline" href="/masuk/">Akun</Link>
            ) : (
              <Link className="btn" href="/masuk/">Masuk</Link>
            ))}
        </div>
        <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-controls="menu"
          aria-label={open ? 'Tutup menu' : 'Buka menu'} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
        <nav id="menu" aria-label="Utama" className={open ? 'nav open' : 'nav'}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined}
              onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <ThemeToggle withLabel />
        </nav>
      </div>
    </header>
  );
}
