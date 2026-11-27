import Link from 'next/link';

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-about">
          <h2>MyAnimeRent</h2>
          <p>Katalog sewa kostum cosplay dari berbagai toko. Konfirmasi dan pembayaran sewa dilakukan antara Anda dan toko.</p>
        </div>
        <nav aria-label="Jelajahi">
          <h2>Jelajahi</h2>
          <ul>
            <li><Link href="/cari/">Katalog kostum</Link></li>
            <li><Link href="/toko/">Toko rental</Link></li>
            <li><Link href="/#cara-sewa">Cara sewa</Link></li>
          </ul>
        </nav>
        <nav aria-label="Akun">
          <h2>Akun</h2>
          <ul>
            <li><Link href="/masuk/">Masuk atau daftar</Link></li>
            <li><Link href="/akun/permintaan/">Permintaan saya</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
