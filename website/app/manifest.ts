import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Steadily',
    short_name: 'Steadily',
    description: 'Daily routine, journal, mood and expense tracker.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F4FB',
    theme_color: '#3B1678',
    icons: [
      { src: '/assets/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/assets/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
