import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Untuk Sayangku',
    short_name: 'Untuk Sayangku',
    description: 'Pulau Diorama 3D Satu Tahun Kita (10 Desember 2025 sampai 10 Desember 2026).',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#F5F0E8',
    theme_color: '#1C1A18',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png'
      }
    ]
  };
}
