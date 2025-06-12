import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Modify - Fashion App',
  description: 'Aplicativo para conectar designers de moda a clientes',
  keywords: ['moda', 'design', 'sustentabilidade', 'upcycling', 'personalização'],
  authors: [{ name: 'Modify Team' }],
  metadataBase: new URL('http://localhost:3000'),
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
} 