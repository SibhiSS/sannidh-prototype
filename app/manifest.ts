import type { MetadataRoute } from 'next'
import { APP_NAME } from '@/lib/config'

// Web app manifest: lets phones install Sannidh to the home screen and open it full screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: APP_NAME,
    short_name: APP_NAME,
    description: 'Home repairs, groceries and rides for you and your family',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#000000', // matches the launch splash, so there is no white flash
    theme_color: '#000000',
    lang: 'en-IN',
    categories: ['lifestyle', 'shopping'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    // Long-press the home-screen icon (Android) to jump straight to a service.
    shortcuts: [
      { name: 'Home repairs', url: '/repairs/plumbing', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Groceries & vegetables', url: '/groceries', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Book a ride', url: '/ride', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  }
}
