'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Backarrow from '@/src/components/BackArrow/BackArrow';
import FormEdit from '@/src/components/Form/Form';
import Loader from '@/src/components/Loader/Loader';
import { IN_LOAD } from '@/src/data/constants';
import { getUser } from '@/src/functions/apiService';
import localAuth from '@/src/functions/localAuth';
import type { AuthSession, UserProfile } from '@/src/types/user';

interface EditProfileViewProps {
  username: string;
}

const EditProfileView = ({ username }: EditProfileViewProps) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const router = useRouter();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let session: AuthSession | null = null;
    try {
      const raw = localAuth();
      session = raw ? (JSON.parse(raw) as AuthSession | null) : null;
    } catch {
      session = null;
    }

    if (!session || session.username !== username) {
      router.replace(`/${username}`);
      return;
    }

    const loadUser = async () => {
      const res = await getUser(username);
      if (!mountedRef.current) return;
      const userInfo = res?.[0];
      if (!userInfo) {
        router.replace('/');
        return;
      }
      setUser(userInfo);
      setLoading(false);
    };

    loadUser();
  }, [username, router]);

  return (
    <div className="relative min-h-svh w-full overflow-x-hidden bg-ink-950">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="glow-orb -left-24 top-10 h-72 w-72 bg-vink-600" />
        <div className="glow-orb -right-20 top-1/2 h-80 w-80 bg-secondary-700/70" />
      </div>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href={`/${username}`}
            aria-label="Volver al perfil"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-vink-100 transition hover:border-vink-400/40 hover:bg-vink-500/20 hover:text-white"
          >
            <Backarrow />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vink-300/70">
              Mi cuenta
            </p>
            <h1 className="truncate text-lg font-bold text-vink-50">Editar perfil</h1>
          </div>
          <nav className="hidden shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-xs font-semibold text-vink-200/70 lg:flex">
            <a
              href="#perfil"
              className="whitespace-nowrap rounded-full px-3 py-1.5 transition hover:bg-white/10 hover:text-white"
            >
              Perfil
            </a>
            <a
              href="#apariencia"
              className="whitespace-nowrap rounded-full px-3 py-1.5 transition hover:bg-white/10 hover:text-white"
            >
              Apariencia
            </a>
            <a
              href="#enlaces"
              className="whitespace-nowrap rounded-full px-3 py-1.5 transition hover:bg-white/10 hover:text-white"
            >
              Enlaces
            </a>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {loading || !user ? (
          <div className="flex items-center justify-center gap-3 py-24 text-vink-100">
            <Loader className="h-9 w-9 text-vink-300" />
            <span className="text-sm font-medium">{IN_LOAD}</span>
          </div>
        ) : (
          <FormEdit data={user} onCancel={() => router.push(`/${username}`)} />
        )}
      </main>
    </div>
  );
};

export default EditProfileView;
