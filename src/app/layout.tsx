import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { getCurrentUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'G2A Compressores — Sistema Interno',
  description: 'Sistema Interno de Gestão e Controle da Empresa — G2A Compressores',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="pt-BR">
      <body className="antialiased bg-[#18181B] text-white">
        <AppShell user={user}>{children}</AppShell>
      </body>
    </html>
  );
}
