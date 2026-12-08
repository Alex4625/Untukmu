import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './reading-room.css';
import { AudioProvider } from '@/components/PersistentAudioPlayer';
import PwaRegister from '@/components/pwa/PwaRegister';

const displayFont = localFont({
  src: [
    { path: '../public/fonts/cormorant-latin-normal.woff2', weight: '300 700', style: 'normal' },
    { path: '../public/fonts/cormorant-latin-italic.woff2', weight: '300 700', style: 'italic' }
  ],
  variable: '--font-display',
  display: 'swap'
});

const sansFont = localFont({
  src: '../public/fonts/dm-sans-latin.woff2',
  weight: '100 1000',
  variable: '--font-sans',
  display: 'swap'
});

export const metadata: Metadata = {
  metadataBase: new URL('https://untukmu.pages.dev'),
  applicationName: 'Untuk Sayangku',
  title: 'Untuk Sayangku - Untuk 10 Desember',
  description: 'Sebuah tempat kecil di internet untuk menyimpan hal-hal indah tentang kamu dan kita.',
  appleWebApp: {
    capable: true,
    title: 'Untuk Sayangku',
    statusBarStyle: 'black-translucent'
  },
  alternates: {
    canonical: '/'
  },
  openGraph: {
    title: 'Untuk Nona - Untuk 10 Desember',
    description: 'Sebuah tempat kecil di internet untuk menyimpan hal-hal indah tentang kamu dan kita.',
    url: '/',
    siteName: 'Untuk Nona',
    locale: 'id_ID',
    type: 'website'
  },
  twitter: {
    card: 'summary',
    title: 'Untuk Nona - Untuk 10 Desember',
    description: 'Sebuah tempat kecil di internet untuk menyimpan hal-hal indah tentang kamu dan kita.'
  },
  robots: {
    index: true,
    follow: true
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f2ece3'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="bg-[#f2ece3]">
      <body className={`${sansFont.variable} ${displayFont.variable} font-sans bg-[#f2ece3] text-[#302725] antialiased selection:bg-[#D4A325] selection:text-[#120804]`}>
        <AudioProvider>
          {children}
          <PwaRegister />
        </AudioProvider>
      </body>
    </html>
  );
}
