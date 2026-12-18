import type { Metadata } from 'next';
import LoginView from './LoginView';

export const metadata: Metadata = {
  title: 'Vink',
  description: 'comienza a usar Vink, tu mejor perfil',
};

export default function LoginPage() {
  return <LoginView />;
}
