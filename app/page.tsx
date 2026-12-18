import type { Metadata } from 'next';
import HomeView from './HomeView';

export const metadata: Metadata = {
  title: 'Vink',
  description: 'crea tu perfil, crea tu presentación',
};

export default function HomePage() {
  return <HomeView />;
}
