import type { Metadata, Viewport } from 'next';
import { Amiri_Quran, IBM_Plex_Sans_Arabic, Manrope } from 'next/font/google';

import { copy } from '@/lib/copy';
import { THEME_KEY } from '@/lib/theme';

import './globals.css';

// next/font copies the font files into the build, so the page asks no other server for them.
const manrope = Manrope({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-manrope', display: 'swap' });
// The Arabic home page's own words (Manrope has no Arabic letters). Loaded only where it's used.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-arabic',
  display: 'swap',
  preload: false,
});
const amiriQuran = Amiri_Quran({ subsets: ['arabic'], weight: '400', variable: '--font-amiri-quran', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL('https://scrollayah.com'),
  // Proves ownership to Bing Webmaster Tools (Google is verified by DNS).
  verification: { other: { 'msvalidate.01': '4B6C52325189907EC194E0012EE3AA0F' } },
  title: copy.meta.title,
  description: copy.meta.description,
  openGraph: {
    title: copy.meta.title,
    description: copy.meta.description,
    url: '/',
    siteName: 'Scroll Ayah',
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['ar_SA'],
  },
  twitter: { card: 'summary_large_image', title: copy.meta.title, description: copy.meta.description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

// Before the first paint: the saved light/dark choice, and on the Arabic home page Arabic, right to left, on <html>
// (the root layout is shared, so it can't know the page; the page itself also sets lang and dir on its wrapper).
const THEME_SCRIPT = `try{var d=document.documentElement;if(/^\\/ar(\\/|$)/.test(location.pathname)){d.lang='ar';d.dir='rtl'}var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==='light'||t==='dark')d.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the script below may set data-theme before React loads.
    <html lang="en" className={`${manrope.variable} ${plexArabic.variable} ${amiriQuran.variable}`} suppressHydrationWarning>
      <head>
        {/* Applied before the first paint so the page doesn't flash (see THEME_SCRIPT). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
