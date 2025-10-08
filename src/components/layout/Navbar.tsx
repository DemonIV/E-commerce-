// src/components/layout/Navbar.tsx
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { getOrSet, CACHE_KEYS, CACHE_TTL } from '@/lib/cache';
import ThemeSelector from '@/components/theme/ThemeSelector';
import CartButton from '@/components/layout/CartButton';
import MobileMenu from '@/components/layout/MobileMenu';

type Category = {
  id: string;
  name: string;
  slug: string;
  order: number;
};

// Kategorileri database'den getir (Redis cache ile)
async function getCategories(): Promise<Category[]> {
  try {
    const categories = await getOrSet(
      CACHE_KEYS.CATEGORIES,
      async () => {
        return await prisma.category.findMany({
          orderBy: { order: 'asc' },
          select: {
            id: true,
            name: true,
            slug: true,
            order: true,
          },
        });
      },
      CACHE_TTL.LONG // Kategoriler nadiren değişir, long cache
    );
    
    return categories;
  } catch (error) {
    console.error('Kategoriler getirilirken hata:', error);
    // Hata durumunda fallback kategoriler
    return [
      { id: '1', name: 'Kolyeler', slug: 'kolyeler', order: 1 },
      { id: '2', name: 'Yüzükler', slug: 'yuzukler', order: 2 },
      { id: '3', name: 'Bileklikler', slug: 'bileklikler', order: 3 },
      { id: '4', name: 'Küpeler', slug: 'kupeler', order: 4 },
    ];
  }
}

// Server Component (async)
export default async function Navbar() {
  const categories = await getCategories();
  
  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center gap-2 text-xl font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="hidden sm:inline">Gümüş Mağaza</span>
          </Link>
          
          {/* Desktop Menü - Kategoriler */}
          <div className="hidden lg:flex items-center gap-1">
            <Link
              href="/urunler"
              className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all font-medium"
            >
              Tüm Ürünler
            </Link>
            
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/kategori/${category.slug}`}
                className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all font-medium"
              >
                {category.name}
              </Link>
            ))}
          </div>
          
          {/* Sağ Menü */}
          <div className="flex items-center gap-2">
            {/* Tema Seçici */}
            <ThemeSelector />
            
            {/* Hesabım Butonu */}
            <Link
              href="/hesabim"
              className="p-2 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
              aria-label="Hesabım"
              title="Hesabım"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>
            
            {/* Sepet Butonu */}
            <CartButton />
            
            {/* Mobil Menü Butonu */}
            <MobileMenu categories={categories} />
          </div>
        </div>
      </div>
    </nav>
  );
}