/**
 * Ürün listesi yüklenirken gösterilecek skeleton screen
 */

export default function ProductsLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Başlık skeleton */}
      <div className="mb-8">
        <div className="h-10 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        <div className="h-6 w-96 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse mt-4"></div>
      </div>

      {/* Filtreler ve sıralama skeleton */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="h-12 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        <div className="h-12 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        <div className="h-12 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
      </div>

      {/* Ürün grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/**
 * Tek bir ürün kartı için skeleton
 */
function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden border border-gray-100 dark:border-gray-700">
      {/* Görsel skeleton */}
      <div className="aspect-square bg-gray-200 dark:bg-gray-700 animate-pulse"></div>

      {/* İçerik skeleton */}
      <div className="p-5 space-y-4">
        {/* Kategori */}
        <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>

        {/* Başlık */}
        <div className="space-y-2">
          <div className="h-5 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-5 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>

        {/* Fiyat */}
        <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>

        {/* Buton */}
        <div className="h-12 w-full bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
      </div>
    </div>
  );
}