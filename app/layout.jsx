import { Unbounded, Manrope } from 'next/font/google';
import './globals.css';

const unbounded = Unbounded({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['500', '700', '800'], variable: '--font-unbounded', display: 'swap' });
const manrope = Manrope({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['400', '500', '600', '700', '800'], variable: '--font-manrope', display: 'swap' });

export const metadata = {
  metadataBase: new URL('https://www.ukolhub.cz'),
  title: 'ÚkolHub — робота й підробітки в Чехії',
  description: 'Робота й підробітки в Чехії без посередників. Знаходьте виконавців і замовлення поруч. Українською, чеською та англійською.',
  icons: { icon: '/icon.svg' },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'ÚkolHub',
    url: 'https://www.ukolhub.cz',
    title: 'ÚkolHub — práce a brigády v Česku',
    description: 'Zadejte úkol nebo najděte zakázku poblíž. Bez prostředníků, česky, ukrajinsky i anglicky.',
    locale: 'cs_CZ',
  },
  keywords: ['brigáda', 'práce Praha', 'řemeslník', 'úkoly', 'робота в Чехії', 'підробіток Прага', 'майстер Прага'],
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport = { themeColor: '#0B0D17', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="uk" className={`${unbounded.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
