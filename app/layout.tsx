import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ProductScope | Shopify Product Research',
  description: 'A product research workspace with product comparisons, saved ideas, supplier marketplace links and a profit calculator.',
  applicationName: 'ProductScope',
  keywords: ['Shopify', 'product research', 'profit calculator', 'product comparison'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
