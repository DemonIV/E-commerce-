/**
 * Root-level loading state
 * Sayfa geçişlerinde gösterilir
 */

export default function Loading() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="text-center">
        {/* Spinner */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          {/* Dış halka */}
          <div className="absolute inset-0 border-4 border-gray-200 dark:border-gray-700 rounded-full"></div>
          
          {/* Dönen halka */}
          <div className="absolute inset-0 border-4 border-transparent border-t-theme-600 rounded-full animate-spin"></div>
          
          {/* İç parlak nokta */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 bg-theme-600 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Yükleniyor metni */}
        <p className="text-lg font-medium text-gray-600 dark:text-gray-400 animate-pulse">
          Yükleniyor...
        </p>
      </div>
    </div>
  );
}