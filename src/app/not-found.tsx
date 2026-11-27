import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="state">
        <h1>Halaman tidak ditemukan</h1>
        <p>Periksa lagi tautannya.</p>
        <Link className="btn" href="/">Ke beranda</Link>
      </div>
    </div>
  );
}
