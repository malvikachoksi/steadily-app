import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import { SITE } from './site';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
});

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  openGraph: {
    type: 'website',
    siteName: 'Steadily',
    images: [{ url: '/assets/og-image.png', width: 1200, height: 630, alt: 'Steadily app screens: My Day, day review and insights' }],
  },
  twitter: { card: 'summary_large_image', images: ['/assets/og-image.png'] },
  icons: {
    icon: { url: '/assets/favicon.svg', type: 'image/svg+xml' },
    apple: '/assets/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#3B1678',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${bricolage.variable}`}>
      <body>{children}</body>
    </html>
  );
}
