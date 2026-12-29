import type { Metadata } from 'next';
import type { ReactNode } from 'react';

interface ProfileLayoutProps {
  params: Promise<{ username: string }>;
  children: ReactNode;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `${username} - Vink`,
    description: `Mira el perfil de ${username}`,
    openGraph: {
      title: `${username} - Vink`,
      description: `Mira el perfil de ${username}`,
      url: `https://vink.vercel.app/${username}`,
    },
  };
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  return children;
}
