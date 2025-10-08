import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

// Google Font - Inter
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// SEO Metadata
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  
  title: {
    default: 'Gümüşhane - 925 Ayar Gümüş Takılar',
    template: '%s | Gümüşhane',
  },
  
  description:
    '925 ayar gümüş kolyeler, yüzükler, bileklikler ve küpeler. Türk malı, el işçiliği gümüş takılar. Ücretsiz kargo ve iade.',
  
  keywords: [
    'gümüş takı',
    '925 ayar gümüş',
    'gümüş kolye',
    'gümüş yüzük',
    'gümüş bileklik',
    'gümüş küpe',
    'türk malı gümüş',
    'el işçiliği takı',
    'gümüşhane',
  ],
  
  authors: [{ name: 'Gümüşhane Dev Team' }],
  
  creator: 'Gümüşhane',
  
  publisher: 'Gümüşhane',
  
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
  
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: '/',
    siteName: 'Gümüşhane',
    title: 'Gümüşhane - 925 Ayar Gümüş Takılar',
    description:
      '925 ayar gümüş kolyeler, yüzükler, bileklikler ve küpeler. Türk malı, el işçiliği gümüş takılar.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Gümüşhane - 925 Ayar Gümüş Takılar',
      },
    ],
  },
  
  twitter: {
    card: 'summary_large_image',
    title: 'Gümüşhane - 925 Ayar Gümüş Takılar',
    description:
      '925 ayar gümüş kolyeler, yüzükler, bileklikler ve küpeler. Türk malı, el işçiliği gümüş takılar.',
    images: ['/og-image.jpg'],
    creator: '@gumusmagaza',
  },
  
  verification: {
    google: 'google-site-verification-code', // TODO: Google Search Console'dan alınacak
  },
  
  alternates: {
    canonical: '/',
  },
  
  category: 'e-commerce',
  
  other: {
    'facebook-domain-verification': 'facebook-verification-code', // TODO: Facebook'tan alınacak
  },
};

// Viewport configuration
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#111827' },
  ],
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="tr" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        
        {/* Manifest */}
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        {/* Navbar */}
        <Navbar />
        
        {/* Main content */}
        <main className="flex-1">
          {children}
        </main>
        
        {/* Footer */}
        <Footer />
        
        {/* Portal root for modals/drawers */}
        <div id="portal-root" />
      </body>
    </html>
  );
}
