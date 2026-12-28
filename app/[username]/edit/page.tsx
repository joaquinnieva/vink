import type { Metadata } from 'next';
import EditProfileView from './EditProfileView';

interface EditProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: EditProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `Editar perfil - ${username} - Vink`,
  };
}

export default async function EditProfilePage({ params }: EditProfilePageProps) {
  const { username } = await params;
  return <EditProfileView username={username} />;
}
