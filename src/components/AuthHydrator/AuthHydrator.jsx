'use client';

import { useEffect } from 'react';
import localAuth from '@/src/functions/localAuth';
import useAuthStore from '@/src/store/authStore';

function AuthHydrator({ children }) {
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const raw = localAuth();
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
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
