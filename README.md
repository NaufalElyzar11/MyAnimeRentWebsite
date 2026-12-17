# Website MyAnimeRent

Next.js + TypeScript dengan server rendering + ISR, memakai backend Supabase yang sama dengan aplikasi.
Di-deploy sebagai container Node (Google Cloud Run sekarang; bisa dipindah ke Cloudflare nanti).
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
npm run build       # server Node di .next/standalone (tidak butuh Supabase saat build)
```

## Halaman

| URL | Isi |
|---|---|
| `/` | Pencarian (kata kunci, kota, ukuran), pintasan anime, kostum terbaru, toko, cara sewa |
| `/cari/?q=&kota=&ukuran=&harga=&kirim=&hal=` | Hasil dan filter (tersimpan di URL) |
| `/kostum/<toko>/<kostum>/` | Halaman kostum ber-HTML (dirender server, disimpan di cache ISR): nama, foto, harga, dan pratinjau WhatsApp/Instagram sudah ada tanpa JavaScript. Lalu disegarkan langsung; cek tanggal per ukuran, perkiraan biaya, ajukan sewa, WA toko bila toko mengizinkan, tombol Bagikan |
| `/kostum/?id=` | Tautan lama: dialihkan permanen (308) ke `/kostum/<toko>/<kostum>/` |
| `/toko/<slug>/` | Profil dan katalog toko ber-HTML (dirender server, cache ISR), tombol Bagikan |
| `/toko/` | Daftar toko. Tautan lama `/toko/?slug=` dialihkan permanen ke `/toko/<slug>/` |
| `/sitemap.xml`, `/robots.txt` | Sitemap dari cache katalog. Selama `NEXT_PUBLIC_SITE_URL` kosong, sitemap kosong dan robots melarang pengindeksan (tahap uji). `/akun/`, `/masuk/`, `/api/` tidak diindeks |
| `/masuk/` | Masuk, daftar, lupa kata sandi, keluar |
| `/akun/profil/` | Nama dan nomor HP (disimpan sebagai +62…; toko hanya melihatnya bila penyewa mencentang izin saat ajukan sewa) |
| `/akun/atur-ulang/` | Kata sandi baru: tujuan tautan di email lupa kata sandi, juga dipakai untuk ganti kata sandi dari profil |
| `/akun/permintaan/` dan `?id=` | Permintaan saya, pesan, batalkan |

## Tata letak

| Lebar layar | Susunan |
|---|---|
| di bawah 900 px | Header ringkas dengan tombol menu; pencarian di baris kedua (kecuali beranda). Di detail kostum ada bilah harga "Cek tanggal" |
| 900 px ke atas | Satu baris header: logo, pencarian, menu. Detail kostum dua kolom |
| 1024 px ke atas | Katalog memakai filter di samping (di layar kecil berupa lembar dari bawah) |
| 1200 px ke atas | Detail kostum tiga kolom: foto, informasi, kotak sewa. Beranda menampilkan sorotan tiga kostum berfoto di hero |

Warna, radius, dan huruf mengikuti `myanimerent/lib/config/theme.dart`. Gayanya ada di `src/app/globals.css`.
Foto kartu berbentuk persegi, sama seperti di aplikasi.

## Animasi

Gerak bergaya anime yang selaras dengan `myanimerent/lib/widgets/sakuga.dart`, tanpa pustaka tambahan.
Semua mati bila perangkat memilih "kurangi animasi".

| Saat | Efek |
|---|---|
| Halaman dibuka | Judul hero meluncur masuk, garis fokus, kilau bintang; di layar lebar tiga kartu membuka seperti kipas |
| Digulir | Kartu, chip, toko, dan langkah "Cara sewa" masuk berurutan |
| Kursor di atas | Kartu miring mengikuti kursor dengan kilap, foto membesar; foto detail bisa diperbesar di titik kursor |
| Ditekan | Tombol memampat lalu memantul; ledakan garis kecil pada tombol utama, chip, ukuran, dan tanggal |
| Cek tanggal | Bulan bergeser, tanggal terpilih muncul berantai, total bergulir, kotak "Sudah dipesan" bergetar |
| Permintaan terkirim | Ledakan besar, garis fokus, dan "ドン!" |

Gaya ada di `src/app/motion.css`, skripnya di `src/lib/motion.ts` dan `src/components/MotionEffects.tsx`.
Untuk elemen baru cukup tambahkan `data-burst`, `data-tilt`, atau bungkus dengan `<Reveal>`.
Garis fokus yang berputar dan sorotan kipas hanya aktif di layar 1200 px ke atas.

## Status pengujian

Build, typecheck, dan tes unit lulus. Server rendering + ISR diuji 17 Desember 2026 dengan server standalone dan RPC tiruan: cache HIT/MISS, revalidasi per tag, 404, redirect tautan lama, sitemap, dan halaman tetap tampil saat Supabase mati. Belum diuji di Cloud Run sungguhan. Profil, lupa kata sandi, dan ganti kata sandi diuji 3 Desember 2026 (server tiruan). Alur browser (cari → filter → cek tanggal → masuk → ajukan → pesan →
batalkan → keluar) diuji pada 28 November 2026 dengan data dari migrasi + `seed.sql` di Postgres 16.
Tampilan diperiksa pada lebar 320 sampai 1920 px (Chromium), terang dan gelap.
API REST, Auth, Storage, dan Edge Functions **ditiru** oleh server uji kecil dan foto memakai gambar tiruan,
jadi alur ini masih perlu diulang pada Supabase lokal asli. Daftar akun baru dan foto katalog asli belum diuji.
HP fisik, Safari iOS, dan browser dalam Instagram/WhatsApp juga belum diuji.
Efek animasi dan mode "kurangi animasi" diperiksa di Chromium; kelancarannya di HP kelas bawah belum diukur.

## Belum dikerjakan

- Favorit, notifikasi dan pembaruan realtime
- Dashboard toko, Etalase, rekap leads
- Bantuan, privasi, syarat, hapus akun, laporkan (wajib sebelum publik)
- Proyek Supabase online, domain sendiri, dan SMTP (container Cloud Run sudah siap, lihat Deploy)

## Catatan keputusan

- Warna mengikuti aplikasi (tombol utama pink pekat), bukan tombol ungu di dokumen desain web.
- Tata letak memakai pola web katalog/rental, tidak meniru layar aplikasi.
- Belum ada pengurutan hasil karena `search_products` belum mendukungnya.
- Judul beranda menganggap jangkauan lokal Kalimantan Selatan; ubah di `src/app/page.tsx` bila lintas kota.

## Lupa kata sandi: pengaturan Supabase

Tautan di email membawa pengguna ke `<alamat web>/akun/atur-ulang/`. Supabase hanya mengizinkan alamat yang terdaftar, jadi tambahkan di `supabase/config.toml` (lokal)
atau Dashboard → Authentication → URL Configuration (online):

```toml
additional_redirect_urls = ["http://127.0.0.1:3000/**", "http://localhost:3000/**"]
```

Untuk produksi tambahkan alamat web yang sebenarnya. Email lokal dapat dibaca di Inbucket (<http://127.0.0.1:54324>).
Bila alamat belum terdaftar, tautan mendarat di halaman lain; web tetap mengalihkan ke formulir kata sandi baru.
Online, email bawaan Supabase dibatasi jumlahnya dan hanya untuk uji coba. Pasang SMTP sendiri sebelum publik.

## Tautan yang bisa dibagikan (SEO dan pratinjau)

Halaman kostum dan toko dirender di server saat pertama dikunjungi, lalu disimpan di cache (ISR).
Alamat dan data pratinjau (judul, deskripsi, foto, harga) sudah ada di HTML, jadi WhatsApp, Instagram, dan mesin pencari membacanya tanpa menjalankan JavaScript.

- Kostum dan toko baru **langsung** punya halaman; tidak perlu build ulang. Build juga tidak menghubungi Supabase.
- Saat listing atau toko berubah, worker Supabase memanggil `POST /api/revalidate/` dengan tag `store:<slug>` (dan `catalog`).
  Kunjungan berikutnya merender ulang halaman toko itu saja. Bila panggilan gagal, halaman tetap diperbarui paling lambat 1 jam (`REVALIDATE_SECONDS`).
- Bila Supabase sedang tidak bisa dihubungi, halaman yang sudah ada di cache tetap tampil.
- Ketersediaan tanggal dan harga tetap dibaca langsung setelah halaman terbuka.
- Isi `NEXT_PUBLIC_SITE_URL` (mis. `https://myanimerent.id`) hanya saat sudah memakai domain sendiri. Tanpa ini tautan kanonik, `og:url`, dan sitemap tidak dibuat, dan robots melarang pengindeksan.
- Batas saat ini (perlu RPC baru sebelum skala nasional): sitemap dan daftar toko memuat maksimal 100 toko (`list_public_stores`),
  dan katalog per toko maksimal sekitar 504 kostum (24 per halaman, offset maksimal 480).
- Foto pratinjau berformat WebP; bila WhatsApp tidak menampilkannya, sediakan versi JPEG di Storage.

Kode cache ada di `src/lib/server-catalog.ts`, kontrak tag di `src/lib/revalidate.ts`, endpoint di `src/app/api/revalidate/route.ts`.

## Deploy ke Google Cloud Run (tahap uji)

Butuh [Google Cloud CLI](https://cloud.google.com/sdk/docs/install), proyek Google Cloud dengan billing account (kredit bulanan
dipasang ke billing account itu), dan proyek Supabase online yang sudah berisi migrasi (lihat `../supabase/README.md`).

```powershell
Set-Location 'F:\Projects\myAnimeRent\website'
gcloud auth login
gcloud config set project <ID_PROYEK_GCP>
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

Copy-Item .env.production.example .env.production   # isi alamat & publishable key Supabase online
$secret = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
$secret                                              # simpan; dipakai juga oleh worker Supabase

gcloud run deploy myanimerent-web --source . --region asia-southeast2 --allow-unauthenticated `
  --max-instances 1 --min-instances 0 --memory 512Mi --cpu 1 `
  --set-env-vars "REVALIDATE_SECRET=$secret"
```

Deploy berikutnya cukup perintah `gcloud run deploy` yang sama (tanpa `--set-env-vars`, nilainya tersimpan).

Setelah dapat alamat `https://myanimerent-web-....run.app`:

1. Tambahkan alamat itu ke `ALLOWED_ORIGINS` Edge Functions dan ke Authentication → URL Configuration di Supabase.
2. Isi secret Edge Function di Supabase: `WEBSITE_REVALIDATE_URL=https://<alamat>/api/revalidate/` dan `WEBSITE_REVALIDATE_SECRET=<$secret>`,
   lalu `npx supabase functions deploy worker`.
3. Pasang **budget alert** di Billing. Alert hanya memberi tahu, tidak menghentikan tagihan.

Kenapa `--max-instances 1`: cache ISR bawaan Next disimpan per instance. Dengan lebih dari satu instance, panggilan revalidasi
hanya mengenai satu instance dan yang lain bisa menyajikan halaman lama sampai 1 jam. Satu instance juga membatasi biaya.
Dengan `--min-instances 0` server tidur saat sepi, jadi kunjungan pertama setelah lama sepi lebih lambat beberapa detik.
Cache juga hilang saat instance diganti; halaman cukup dirender ulang dari Supabase.

## Pindah ke Cloudflare (saat launching)

Kode tidak bergantung pada Cloud Run: tidak ada API khusus Google. Yang berubah hanya cara deploy:

- Pasang adapter Cloudflare untuk Next.js (vinext atau `@opennextjs/cloudflare`) dan `wrangler`, dengan cache ISR bersama (R2/KV dan tag cache).
  Cache bersama ini yang menghapus batas satu instance di atas.
- `REVALIDATE_SECRET` menjadi secret Worker; alamat `WEBSITE_REVALIDATE_URL` di Supabase diganti ke domain baru.
- `Dockerfile`, `.dockerignore`, dan `.gcloudignore` tidak dipakai lagi.
- Uji ulang ISR di sana (`x-nextjs-cache` dan alur revalidasi) sebelum mengalihkan domain.
