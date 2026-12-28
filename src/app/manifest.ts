import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'StudioCannelle',
    short_name: 'Cannelle',
    description: 'We add spice to your brand.',
    start_url: '/',
    display: 'browser',
    background_color: '#d82113',
    theme_color: '#d82113',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
