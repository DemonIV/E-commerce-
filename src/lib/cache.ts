// src/lib/cache.ts
// Basit in-memory cache (Redis yerine)
// Not: Her server restart'ta temizlenir

type CacheEntry<T> = {
  data: T;
  expiry: number;
};

const memoryCache = new Map<string, CacheEntry<unknown>>();

// Cache anahtarları
export const CACHE_KEYS = {
  CATEGORIES: 'categories',
  PRODUCTS_LIST: 'products:list:',
  PRODUCT_DETAIL: 'product:detail:',
  RELATED_PRODUCTS: 'related:products:',
  CART: 'cart:',
} as const;

// Cache süreler (milisaniye)
export const CACHE_TTL = {
  SHORT: 60 * 1000 * 5,        // 5 dakika
  MEDIUM: 60 * 1000 * 30,       // 30 dakika
  LONG: 60 * 1000 * 60 * 24,    // 24 saat
} as const;

// Cache helper - Get or Set pattern
export async function getOrSet<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = CACHE_TTL.MEDIUM
): Promise<T> {
  try {
    // Cache'den oku
    const cached = memoryCache.get(key) as CacheEntry<T> | undefined;
    
    if (cached && cached.expiry > Date.now()) {
      // Cache geçerli, döndür
      return cached.data;
    }
    
    // Cache'de yok veya süresi dolmuş, veriyi getir
    const data = await fetcher();
    
    // Cache'e yaz
    memoryCache.set(key, {
      data,
      expiry: Date.now() + ttl,
    });
    
    return data;
  } catch (error) {
    if (error instanceof Error) {
      console.warn(`Cache işlem hatası (${key}):`, error.message);
    }
    // Hata durumunda direkt veriyi getir
    return await fetcher();
  }
}

// Cache'i temizle
export function clearCache(key: string): void {
  memoryCache.delete(key);
}

// Tüm cache'i temizle (pattern ile)
export function clearCachePattern(pattern: string): void {
  const keys = Array.from(memoryCache.keys());
  keys.forEach((key) => {
    if (key.startsWith(pattern)) {
      memoryCache.delete(key);
    }
  });
}

// Periyodik cache temizleme (süresi dolmuş kayıtlar)
setInterval(() => {
  const now = Date.now();
  const keys = Array.from(memoryCache.keys());
  
  keys.forEach((key) => {
    const entry = memoryCache.get(key);
    if (entry && entry.expiry < now) {
      memoryCache.delete(key);
    }
  });
}, 60 * 1000); // Her 1 dakikada bir temizle

console.log('✅ In-memory cache aktif (Redis kullanılmıyor)');

export default null; // Redis yerine null export