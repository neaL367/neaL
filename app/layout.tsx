import './globals.css';
import { GeistSerif } from 'geist/font/serif';
import { baseUrl } from '@/app/sitemap';
import type { Metadata, Viewport } from 'next';
import LenisProvider from '@/components/lenis-provider';
import { FaviconCube } from '@/components/favicon-cube';
import { FaviconFpsReadout } from '@/components/favicon-fps-readout';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: { default: 'Neal367', template: '%s | Neal367' },
  description: 'Lazy coding | Gamer | PixelArt | Rockstar Games fan',
  icons: {
    icon: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Neal367',
    description: 'Lazy coding | Gamer | PixelArt | Rockstar Games fan',
    url: baseUrl,
    siteName: 'Neal367',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${baseUrl}/opengraph-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'neaL367 - Personal website',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NeaL367',
    description: 'Lazy coding | Gamer | PixelArt | Rockstar Games fan',
    creator: '@NL367',
    images: `${baseUrl}/opengraph-image.jpg`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout(props: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={GeistSerif.variable}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <FaviconCube />
        <FaviconFpsReadout />
        <LenisProvider>
          <main className="w-full">{props.children}</main>
        </LenisProvider>
      </body>
    </html>
  );
}
