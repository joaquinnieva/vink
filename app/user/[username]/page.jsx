import ProfileView from './ProfileView';

export async function generateMetadata({ params }) {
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

export default async function ProfilePage({ params }) {
  const { username } = await params;
  return <ProfileView username={username} />;
}
