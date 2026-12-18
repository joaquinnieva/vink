'use client';

import { useEffect, type ReactNode } from 'react';
import localAuth from '@/src/functions/localAuth';
import useAuthStore from '@/src/store/authStore';
import type { AuthSession } from '@/src/types/user';

interface AuthHydratorProps {
  children: ReactNode;
}

function AuthHydrator({ children }: AuthHydratorProps) {
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const raw = localAuth();
    if (!raw) return;
    try {
      const data = JSON.parse(raw) as AuthSession | null;
      if (data) {
        login(data);
      }
    } catch {
      localAuth('logout');
    }
  }, [login]);

  return children;
}

export default AuthHydrator;
