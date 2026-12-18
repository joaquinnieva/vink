import AuthHydrator from '@/src/components/AuthHydrator/AuthHydrator';
import './globals.css';

export const metadata = {
  title: 'Vink',
  description: 'crea tu perfil, crea tu presentación',
  authors: [{ name: 'Joaquín Nieva' }],
  icons: {
    icon: '/vinkLOGO.png',
  },
};

export const viewport = {
  themeColor: '#08050f',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthHydrator>{children}</AuthHydrator>
      </body>
    </html>
  );
}
