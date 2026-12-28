import type { Metadata, Viewport } from 'next';
import { DM_Mono, Inter_Tight, Poppins } from 'next/font/google';
import type { ReactNode } from 'react';
import { CookieConsent } from '../components/site/CookieConsent';
import { SITE } from '../config/site';
import './globals.css';
import './site.css';

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-inter-tight',
});
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
});
const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-dm-mono',
});

/* Without a configured domain Next.js falls back to the address it is running on. */
export const metadata: Metadata = SITE.url ? { metadataBase: new URL(SITE.url) } : {};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#d82113',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${interTight.variable} ${poppins.variable} ${dmMono.variable}`}>
      <body>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
