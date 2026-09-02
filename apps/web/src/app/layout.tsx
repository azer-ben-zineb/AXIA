import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'AzerDataVolt — Universal Digital Vault Platform',
  description:
    'Secure multi-tenant digital vault platform with dynamic custom form engine, Argon2 encryption, and RBAC governance.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="bg-white text-[#222222] min-h-screen font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
