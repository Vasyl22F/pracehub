import { Unbounded, Manrope } from 'next/font/google';
import '../app/globals.css';

const unbounded = Unbounded({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['500', '700', '800'], variable: '--font-unbounded', display: 'swap' });
const manrope = Manrope({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['400', '500', '600', '700', '800'], variable: '--font-manrope', display: 'swap' });

export const baseMetadata = {
  metadataBase: new URL('https://www.ukolhub.cz'),
  title: 'ÚkolHub',
  icons: { icon: '/icon.svg' },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const baseViewport = { themeColor: '#0B0D17', width: 'device-width', initialScale: 1 };

// The site has one root layout per language group, so <html lang> matches the text Google receives
export default function RootShell({ lang, children }) {
  return (
    <html lang={lang} className={`${unbounded.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
