import { HeroSearch } from '@/components/HeroSearch';
import { HeroShowcase } from '@/components/HeroShowcase';
import { HomeCatalog } from '@/components/HomeCatalog';
import { Reveal } from '@/components/Reveal';

const steps = [
  ['Cari kostum', 'Cari karakter atau anime dari semua toko.'],
  ['Cek tanggal', 'Pilih ukuran, lalu lihat tanggal yang sudah dipesan.'],
  ['Ajukan sewa', 'Kirim permintaan dan balas pertanyaan toko di web ini.'],
  ['Tunggu konfirmasi', 'Setelah toko mengonfirmasi, tanggalnya terkunci untuk Anda.'],
];

export default function HomePage() {
  return (
    <>
      <section className="hero" data-parallax>
        <div className="sparkles" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
        </div>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1><span>Cari kostum cosplay </span><span>di Kalimantan Selatan</span></h1>
            <p>Lihat tanggal yang sudah dipesan, lalu ajukan sewa ke toko. Tidak perlu tanya dulu lewat WhatsApp.</p>
            <HeroSearch />
          </div>
          <HeroShowcase />
        </div>
      </section>

      <div className="wrap">
        <HomeCatalog />

        <section id="cara-sewa" className="section how" aria-labelledby="judul-cara">
          <h2 id="judul-cara">Cara sewa</h2>
          <Reveal as="ol">
            {steps.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </Reveal>
        </section>
      </div>
    </>
  );
}
