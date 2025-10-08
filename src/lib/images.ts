/**
 * Görsel yardımcı fonksiyonları
 * Placeholder'lar ve görsel URL'leri yönetir
 */

export const IMAGE_PATHS = {
  // Placeholder görseller
  PRODUCT_PLACEHOLDER: '/images/placeholders/product.jpg',
  CATEGORY_PLACEHOLDER: '/images/placeholders/category.jpg',
  LOGO: '/images/logo/logo.svg',
  LOGO_DARK: '/images/logo/logo-dark.svg',
  
  // Dizinler
  PRODUCTS: '/images/products',
  CATEGORIES: '/images/categories',
} as const;

/**
 * Ürün görseli URL'i oluşturur
 * Eğer görsel yoksa placeholder döner
 */
export function getProductImageUrl(slug: string, imageIndex: number = 1): string {
  // Gerçek görsel varsa onun yolunu döner
  // Şu an için placeholder
  return IMAGE_PATHS.PRODUCT_PLACEHOLDER;
  
  // Gerçek kullanım (görseller yüklendiğinde):
  // return `${IMAGE_PATHS.PRODUCTS}/${slug}-${imageIndex}.jpg`;
}

/**
 * Kategori banner görseli URL'i
 */
export function getCategoryImageUrl(categorySlug: string): string {
  return IMAGE_PATHS.CATEGORY_PLACEHOLDER;
  
  // Gerçek kullanım:
  // return `${IMAGE_PATHS.CATEGORIES}/${categorySlug}-banner.jpg`;
}

/**
 * Logo URL'i - tema bazlı
 */
export function getLogoUrl(isDark: boolean = false): string {
  return isDark ? IMAGE_PATHS.LOGO_DARK : IMAGE_PATHS.LOGO;
}

/**
 * Birden fazla ürün görseli için URL listesi
 * Ürün galeri için kullanılır
 */
export function getProductImages(slug: string, count: number = 4): string[] {
  // Şu an 4 adet placeholder döner
  return Array.from({ length: count }, (_, i) => 
    getProductImageUrl(slug, i + 1)
  );
}

/**
 * Next.js Image component için optimize edilmiş boyutlar
 */
export const IMAGE_SIZES = {
  // Ürün kartı görseli
  PRODUCT_CARD: {
    width: 400,
    height: 400,
    quality: 85,
  },
  // Ürün detay görseli
  PRODUCT_DETAIL: {
    width: 800,
    height: 800,
    quality: 90,
  },
  // Thumbnail
  THUMBNAIL: {
    width: 100,
    height: 100,
    quality: 75,
  },
  // Kategori banner
  CATEGORY_BANNER: {
    width: 1920,
    height: 400,
    quality: 85,
  },
} as const;

/**
 * Görsel alt metni oluşturur (SEO için)
 */
export function getImageAlt(productName: string, variant?: string): string {
  return variant 
    ? `${productName} - ${variant}`
    : productName;
}