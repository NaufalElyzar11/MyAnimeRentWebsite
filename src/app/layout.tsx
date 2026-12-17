import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import './globals.css';
import './motion.css';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { MotionEffects } from '@/components/MotionEffects';
import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  ...(siteUrl() ? { metadataBase: new URL(siteUrl()!) } : {}),
  title: { default: 'MyAnimeRent: cari kostum cosplay', template: '%s | MyAnimeRent' },
  description: 'Cari kostum cosplay lintas toko rental, cek tanggal yang sudah dipesan, lalu ajukan sewa.',
};

// Dijalankan sebelum halaman digambar agar tema pilihan tidak berkedip.
const themeScript = `try{var t=localStorage.getItem('tema');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#isi" className="skip">Lompat ke isi</a>
        <AuthProvider>
          <Header />
          <main id="isi">{children}</main>
        </AuthProvider>
        <Footer />
        <MotionEffects />
      </body>
    </html>
  );
}
