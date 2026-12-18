import type { Metadata } from 'next';
import RegisterView from './RegisterView';

export const metadata: Metadata = {
  title: 'Vink',
  description: 'comienza a usar Vink, tu mejor perfil',
};

export default function RegisterPage() {
  return <RegisterView />;
}
