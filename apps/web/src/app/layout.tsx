import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { QueryProvider } from '../providers/query-provider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Modify - Conectando Designers e Clientes',
  description: 'Plataforma que conecta designers de moda a clientes para criações únicas e sustentáveis',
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
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
} 