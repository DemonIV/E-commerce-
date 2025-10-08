'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useFavorites } from '@/hooks/useFavorites';
import ProductCard from '@/components/product/ProductCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Product, Category } from '@prisma/client';

type ProductWithCategory = Product & {
  category: Category;
};

export default function FavoritesContent() {
  const { favorites, removeFavorite } = useFavorites();
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavoriteProducts = async () => {
      console.log('🔵 Favoriler yükleniyor...', favorites);
      
      if (favorites.length === 0) {
        console.log('⚠️ Favori yok');
        setProducts([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('📡 API isteği atılıyor:', favorites);
        
        const response = await fetch('/api/products/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productIds: favorites }),
        });

        console.log('📥 API yanıtı:', response.status);

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Ürünler geldi:', data);
          setProducts(data.products || []);
        } else {
          console.error('❌ API hatası:', response.status);
        }
      } catch (error) {
        console.error('❌ Fetch hatası:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavoriteProducts();
  }, [favorites]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" text="Favoriler yükleniyor..." />
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
          <svg
            className="w-16 h-16 text-gray-400 dark:text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Henüz Favori Ürününüz Yok
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Beğendiğiniz ürünleri favorilere ekleyerek daha sonra kolayca ulaşabilirsiniz.
        </p>
        <Link
          href="/urunler"
          className="inline-flex items-center gap-2 px-8 py-4 bg-theme-600 hover:bg-theme-700 text-white font-semibold rounded-xl transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
          Ürünleri İncele
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Başlık */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Favorilerim
        </h1>
        <p className="text-gray-600 dark:text-gray-400" suppressHydrationWarning>
          {favorites.length} favori ürününüz var
        </p>
      </div>

      {/* Ürün grid'i */}
      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-400">
            Favori ürünleriniz yüklenemedi. Lütfen sayfayı yenileyin.
          </p>
        </div>
      )}
    </div>
  );
}