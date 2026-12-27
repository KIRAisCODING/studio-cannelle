import type { Metadata, Viewport } from 'next';
import { Anton, DM_Mono, Inter_Tight, Poppins } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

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
const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
});
const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-dm-mono',
});

export const metadata: Metadata = {
  title: 'Studio Cannelle — We add spice to your brand',
  description:
    'Studio Cannelle, a Mumbai creative design studio website. Scroll-driven experience with a galloping black horse on red, a chrome star logo that travels between sections, blur transitions between red, white and black pages, a 3D carousel, services, a referral coupon, philosophy, process, an enquiry form and a sunset footer.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${interTight.variable} ${poppins.variable} ${dmMono.variable} ${anton.variable}`}>
      <body>{children}</body>
    </html>
  );
}
