import { create } from 'zustand';

const useAuthStore = create((set) => ({
  session: false,
  login: (session) => set({ session }),
  logout: () => set({ session: false }),
}));

export default useAuthStore;
