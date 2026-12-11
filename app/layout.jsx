import { Unbounded, Manrope } from 'next/font/google';
import './globals.css';

const unbounded = Unbounded({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['500', '700', '800'], variable: '--font-unbounded', display: 'swap' });
const manrope = Manrope({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: ['400', '500', '600', '700', '800'], variable: '--font-manrope', display: 'swap' });

export const metadata = {
  title: 'PráceHub — робота й підробітки в Чехії',
  description: 'Робота й підробітки в Чехії без посередників. Знаходьте виконавців і замовлення поруч. Українською, чеською та англійською.',
  icons: { icon: '/icon.svg' },
};

export const viewport = { themeColor: '#0B0D17', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="uk" className={`${unbounded.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
