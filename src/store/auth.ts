import { create } from 'zustand';

import type { Session } from '@/api/types';

// Одоогоор санах ойд л хадгална. Дараа нь expo-secure-store-д хадгалах.
interface AuthState {
  session: Session | null;
  signIn: (session: Session) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  signIn: (session) => set({ session }),
  signOut: () => set({ session: null }),
}));
