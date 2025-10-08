import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Sepet item tipi
export interface CartItem {
  id: string;              // Ürün ID
  name: string;            // Ürün adı
  slug: string;            // URL için
  price: number;           // Fiyat
  quantity: number;        // Adet
  image: string;           // Ürün görseli
  categoryName?: string;   // Kategori adı (opsiyonel)
  weight?: string;         // Ağırlık (opsiyonel)
  purity?: string;         // Ayar bilgisi (opsiyonel)
}

// Store state tipi
interface CartState {
  items: CartItem[];
  isOpen: boolean;         // Sepet drawer açık mı?
  
  // Actions
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  
  // Computed values
  totalItems: () => number;
  totalPrice: () => number;
  getItemQuantity: (productId: string) => number;
}

/**
 * Zustand Cart Store
 * localStorage ile persist edilir (sayfa yenilense bile sepet kalır)
 */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      /**
       * Sepete ürün ekle
       * Eğer ürün zaten varsa quantity'yi artır
       */
      addItem: (item: CartItem) => {
        set((state) => {
          const existingItem = state.items.find((i) => i.id === item.id);

          if (existingItem) {
            // Ürün zaten sepette - quantity artır
            return {
              items: state.items.map((i) =>
                i.id === item.id
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }

          // Yeni ürün ekle
          return {
            items: [...state.items, item],
          };
        });
      },

      /**
       * Sepetten ürün çıkar
       */
      removeItem: (productId: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
      },

      /**
       * Ürün adedini güncelle
       * quantity 0 ise ürünü sepetten çıkar
       */
      updateQuantity: (productId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId ? { ...item, quantity } : item
          ),
        }));
      },

      /**
       * Sepeti tamamen boşalt
       */
      clearCart: () => {
        set({ items: [] });
      },

      /**
       * Sepet drawer'ı aç/kapat
       */
      toggleCart: () => {
        set((state) => ({ isOpen: !state.isOpen }));
      },

      /**
       * Sepet drawer'ı aç
       */
      openCart: () => {
        set({ isOpen: true });
      },

      /**
       * Sepet drawer'ı kapat
       */
      closeCart: () => {
        set({ isOpen: false });
      },

      /**
       * Toplam ürün sayısı
       */
      totalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      /**
       * Toplam fiyat
       */
      totalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },

      /**
       * Belirli bir ürünün sepetteki adedini al
       */
      getItemQuantity: (productId: string) => {
        const item = get().items.find((i) => i.id === productId);
        return item?.quantity ?? 0;
      },
    }),
    {
      name: 'gumus-cart-storage', // localStorage key
      storage: createJSONStorage(() => localStorage),
      
      // Sadece items'ı persist et (isOpen'i kaydetme)
      partialize: (state) => ({ items: state.items }),
    }
  )
);

/**
 * Format fiyat - TL cinsinden göster
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(price);
}

/**
 * Sepet boş mu kontrolü
 */
export function useIsCartEmpty(): boolean {
  const items = useCart((state) => state.items);
  return items.length === 0;
}

/**
 * Sepetteki toplam ürün sayısı (hook olarak)
 */
export function useCartItemCount(): number {
  const items = useCart((state) => state.items);
  return items.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Sepetteki toplam fiyat (hook olarak)
 */
export function useCartTotal(): number {
  const items = useCart((state) => state.items);
  return items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}