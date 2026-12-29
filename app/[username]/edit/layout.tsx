import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `Editar perfil - ${username} - Vink`,
  };
}

export default function EditProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
