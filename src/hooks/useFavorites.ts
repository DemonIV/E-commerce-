import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Favoriler state interface
 */
interface FavoritesState {
  favorites: string[]; // Product ID'leri
  addFavorite: (productId: string) => void;
  removeFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  clearFavorites: () => void;
}

/**
 * Favoriler store
 * localStorage ile persist edilir
 */
export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],

      /**
       * Favorilere ekle
       */
      addFavorite: (productId: string) => {
        set((state) => {
          // Zaten favorideyse ekleme
          if (state.favorites.includes(productId)) {
            return state;
          }

          return {
            favorites: [...state.favorites, productId],
          };
        });
      },

      /**
       * Favorilerden çıkar
       */
      removeFavorite: (productId: string) => {
        set((state) => ({
          favorites: state.favorites.filter((id) => id !== productId),
        }));
      },

      /**
       * Favoride mi kontrol et
       */
      isFavorite: (productId: string) => {
        return get().favorites.includes(productId);
      },

      /**
       * Tüm favorileri temizle
       */
      clearFavorites: () => {
        set({ favorites: [] });
      },
    }),
    {
      name: 'gumus-magaza-favorites', // localStorage key
    }
  )
);