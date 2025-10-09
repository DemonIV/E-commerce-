import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

/**
 * Auth store - Kullanıcı oturum yönetimi
 * localStorage ile persist edilir
 */
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      /**
       * Giriş yap
       */
      login: (user: User) => {
        set({
          user,
          isAuthenticated: true,
        });
      },

      /**
       * Çıkış yap
       */
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      /**
       * Kullanıcı bilgilerini güncelle
       */
      updateUser: (updatedData: Partial<User>) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updatedData } : null,
        }));
      },
    }),
    {
      name: 'gumus-magaza-auth', // localStorage key
    }
  )
);