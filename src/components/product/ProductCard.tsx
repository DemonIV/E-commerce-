import Link from 'next/link';
import Image from 'next/image';
import { Product, Category } from '@prisma/client';
import AddToCartButton from './AddToCartButton';
import FavoriteButton from './FavoriteButton';
import { getProductImageUrl, getImageAlt, IMAGE_SIZES } from '@/lib/images';

interface ProductCardProps {
  product: Product & {
    category: Category;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  // Prisma Decimal'leri number'a dönüştür
  const price = Number(product.price);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;
  
  const hasDiscount = oldPrice && oldPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
      {/* Favoriye ekle butonu */}
      <div className="absolute top-3 right-3 z-10">
        <FavoriteButton productId={product.id} />
      </div>

      {/* İndirim badge'i */}
      {hasDiscount && discountPercent > 0 && (
        <div className="absolute top-3 left-3 z-10">
          <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
            %{discountPercent} İndirim
          </span>
        </div>
      )}

      {/* Stok durumu */}
      {product.stock === 0 && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
          <span className="bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold text-lg shadow-xl">
            Stokta Yok
          </span>
        </div>
      )}

      {/* Ürün görseli */}
      <Link href={`/urunler/${product.slug}`} className="block relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-900">
        <Image
          src={getProductImageUrl(product.slug)}
          alt={getImageAlt(product.name)}
          fill
          sizes={`(max-width: 768px) 50vw, (max-width: 1200px) 33vw, ${IMAGE_SIZES.PRODUCT_CARD.width}px`}
          className="object-cover group-hover:scale-110 transition-transform duration-500"
          quality={IMAGE_SIZES.PRODUCT_CARD.quality}
          placeholder="blur"
          blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2YzZjRmNiIvPjwvc3ZnPg=="
        />
      </Link>

      {/* Ürün bilgileri */}
      <div className="p-5">
        {/* Kategori */}
        <Link
          href={`/kategori/${product.category.name.toLowerCase()}`}
          className="text-xs font-medium text-theme-600 dark:text-theme-400 hover:text-theme-700 dark:hover:text-theme-300 transition-colors"
        >
          {product.category.name}
        </Link>

        {/* Ürün adı */}
        <Link href={`/urunler/${product.slug}`}>
          <h3 className="mt-2 text-base font-semibold text-gray-900 dark:text-white group-hover:text-theme-600 dark:group-hover:text-theme-400 transition-colors line-clamp-2 min-h-[3rem]">
            {product.name}
          </h3>
        </Link>

        {/* Fiyat */}
        <div className="mt-3 flex items-center gap-2">
          <span className="text-2xl font-bold text-gray-900 dark:text-white">
            {price.toLocaleString('tr-TR')}₺
          </span>
          {hasDiscount && oldPrice && (
            <span className="text-sm font-medium text-gray-400 line-through">
              {oldPrice.toLocaleString('tr-TR')}₺
            </span>
          )}
        </div>

        {/* Sepete ekle butonu */}
        <div className="mt-4">
          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: price, // Dönüştürülmüş number kullan
              stock: product.stock,
            }}
            disabled={product.stock === 0}
            size="md"
          />
        </div>
      </div>
    </div>
  );
}