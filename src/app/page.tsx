import { HeroSearch } from '@/components/HeroSearch';
import { HomeCatalog } from '@/components/HomeCatalog';

const steps = [
  ['Cari kostum', 'Cari karakter atau anime dari semua toko.'],
  ['Cek tanggal', 'Pilih ukuran, lalu lihat tanggal yang sudah dipesan.'],
  ['Ajukan sewa', 'Kirim permintaan dan balas pertanyaan toko di web ini.'],
  ['Tunggu konfirmasi', 'Setelah toko mengonfirmasi, tanggalnya terkunci untuk Anda.'],
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Cari kostum cosplay di Kalimantan Selatan</h1>
          <p>Lihat tanggal yang sudah dipesan, lalu ajukan sewa ke toko. Tidak perlu tanya dulu lewat WhatsApp.</p>
          <HeroSearch />
        </div>
      </section>

      <div className="wrap">
        <HomeCatalog />

        <section id="cara-sewa" className="section how" aria-labelledby="judul-cara">
          <h2 id="judul-cara">Cara sewa</h2>
          <ol>
            {steps.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
