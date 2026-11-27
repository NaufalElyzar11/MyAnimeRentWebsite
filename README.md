# Website MyAnimeRent

Next.js + TypeScript dengan static export, memakai backend Supabase yang sama dengan aplikasi.
Spesifikasi: [`../persiapan-website`](../persiapan-website/README.md). Backend: [`../supabase`](../supabase/README.md).

## Menjalankan di komputer (Windows)

Butuh Node.js 22 atau lebih baru. Backend lokal harus berjalan: `npx supabase start`,
`npx supabase db reset`, dan `npx supabase functions serve` dari root proyek.
Agar katalog bergambar, jalankan `npm run gambar-demo` di `supabase/tests/functions`.

```powershell
Set-Location 'F:\Projects\myAnimeRent\website'
Copy-Item .env.example .env.local   # sekali; isi Publishable key dari `npx supabase status`
npm install
npm run dev                         # buka http://localhost:3000
```

Buka lewat `localhost:3000` atau `127.0.0.1:3000`. Origin lain harus ditambahkan ke `ALLOWED_ORIGINS`
di `supabase/functions/.env`, kalau tidak kirim permintaan akan ditolak browser.
Akun demo: `penyewa@demo.local` / `demo12345` (lokal saja).

Hanya kunci **publishable** yang boleh dipakai. Kunci secret/`service_role` tidak boleh masuk ke website.

## Pemeriksaan

```powershell
npm test            # aturan tanggal, perkiraan harga, tujuan redirect
npm run typecheck
npm run build       # hasil statis di folder out/
```

## Halaman

| URL | Isi |
|---|---|
| `/` | Pencarian (kata kunci, kota, ukuran), pintasan anime, kostum terbaru, toko, cara sewa |
| `/cari/?q=&kota=&ukuran=&harga=&kirim=&hal=` | Hasil dan filter (tersimpan di URL) |
| `/kostum/?id=` | Detail, cek tanggal per ukuran, perkiraan biaya, ajukan sewa, WA toko bila toko mengizinkan, kostum lain dari toko yang sama |
| `/toko/` dan `/toko/?slug=` | Daftar toko, profil dan katalog toko |
| `/masuk/` | Masuk, daftar, keluar |
| `/akun/permintaan/` dan `?id=` | Permintaan saya, pesan, batalkan |

## Tata letak

| Lebar layar | Susunan |
|---|---|
| di bawah 900 px | Header ringkas dengan tombol menu; pencarian di baris kedua (kecuali beranda). Di detail kostum ada bilah harga "Cek tanggal" |
| 900 px ke atas | Satu baris header: logo, pencarian, menu. Detail kostum dua kolom |
| 1024 px ke atas | Katalog memakai filter di samping (di layar kecil berupa lembar dari bawah) |
| 1200 px ke atas | Detail kostum tiga kolom: foto, informasi, kotak sewa |

Warna, radius, dan huruf mengikuti `myanimerent/lib/config/theme.dart`. Gayanya ada di `src/app/globals.css`.
Foto kartu berbentuk persegi, sama seperti di aplikasi.

## Status pengujian

Build, typecheck, dan tes unit lulus. Alur browser (cari → filter → cek tanggal → masuk → ajukan → pesan →
batalkan → keluar) diuji pada 28 November 2026 dengan data dari migrasi + `seed.sql` di Postgres 16.
Tampilan diperiksa pada lebar 320 sampai 1920 px (Chromium), terang dan gelap.
API REST, Auth, Storage, dan Edge Functions **ditiru** oleh server uji kecil dan foto memakai gambar tiruan,
jadi alur ini masih perlu diulang pada Supabase lokal asli. Daftar akun baru dan foto katalog asli belum diuji.
HP fisik, Safari iOS, dan browser dalam Instagram/WhatsApp juga belum diuji.

## Belum dikerjakan

- Halaman slug ber-HTML untuk SEO, sitemap, dan alur build/takedown (spike B07)
- Favorit, lupa kata sandi, profil/nomor HP, notifikasi dan pembaruan realtime
- Dashboard toko, Etalase, rekap leads
- Bantuan, privasi, syarat, hapus akun, laporkan (wajib sebelum publik)
- Deployment ke hosting, domain, dan proyek Supabase staging/produksi

## Catatan keputusan

- Warna mengikuti aplikasi (tombol utama pink pekat), bukan tombol ungu di dokumen desain web.
- Tata letak memakai pola web katalog/rental, tidak meniru layar aplikasi.
- Belum ada pengurutan hasil karena `search_products` belum mendukungnya.
- Judul beranda menganggap jangkauan lokal Kalimantan Selatan; ubah di `src/app/page.tsx` bila lintas kota.
