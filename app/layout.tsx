import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import AuthHydrator from '@/src/components/AuthHydrator/AuthHydrator';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vink',
  description: 'crea tu perfil, crea tu presentación',
  authors: [{ name: 'Joaquín Nieva' }],
  icons: {
    icon: '/vinkLOGO.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#08050f',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body>
        <AuthHydrator>{children}</AuthHydrator>
      </body>
    </html>
  );
}
