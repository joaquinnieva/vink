import { create } from 'zustand';
import type { AuthSession } from '@/src/types/user';

interface AuthState {
  session: AuthSession | false;
  login: (session: AuthSession) => void;
  logout: () => void;
}

const useAuthStore = create<AuthState>((set) => ({
  session: false,
  login: (session) => set({ session }),
  logout: () => set({ session: false }),
}));

export default useAuthStore;
