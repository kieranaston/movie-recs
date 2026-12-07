import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { SiteNav } from '@/components/SiteNav';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Movie Recs',
  description: 'Browse movies by genre, filtered to the ones worth your time, with underseen gems surfaced',
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'
  ),
  openGraph: {
    title: 'Movie Recs',
    description: 'Browse movies by genre, filtered to the ones worth your time, with underseen gems surfaced',
    type: 'website',
    locale: 'en_CA',
    siteName: 'Movie Recs',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Movie Recs',
    description: 'Browse movies by genre, filtered to the ones worth your time, with underseen gems surfaced',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{ children: React.ReactNode; modal: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <SiteNav />
        <main className="flex-1">{children}</main>
        {modal /* movie screen (app/@modal), shown over the page */}
      </body>
    </html>
  );
}