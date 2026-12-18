import type { Metadata } from 'next';
import ProfileView from './ProfileView';

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `${username} - Vink`,
    description: `Mira el perfil de ${username}`,
    openGraph: {
      title: `${username} - Vink`,
      description: `Mira el perfil de ${username}`,
      url: `https://vink.vercel.app/user/${username}`,
    },
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  return <ProfileView username={username} />;
}
