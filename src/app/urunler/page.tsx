// src/app/urunler/page.tsx
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getOrSet, CACHE_KEYS, CACHE_TTL } from '@/lib/cache';
import ProductCard from '@/components/product/ProductCard';
import SortSelect from '@/components/product/SortSelect';

// Tip tanımlamaları
type SearchParams = {
  kategori?: string;
  siralama?: string;
  sayfa?: string;
  fiyat_min?: string;
  fiyat_max?: string;
};

type PageProps = {
  searchParams: SearchParams;
};

type ProductWithCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  weight: string | null;
  purity: string | null;
  images: string[];
  featured: boolean;
  isActive: boolean;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

// SEO Metadata
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const kategori = searchParams.kategori;
  
  let title = 'Tüm Ürünler | Gümüş Mağaza';
  let description = '925 ayar gümüş kolye, yüzük, bileklik ve küpe modellerimizi keşfedin. Kaliteli el işçiliği, uygun fiyat.';
  
  if (kategori) {
    // Kategori adını düzelt
    const kategoriAdi = kategori
      .replace('kolyeler', 'Kolyeler')
      .replace('yuzukler', 'Yüzükler')
      .replace('bileklikler', 'Bileklikler')
      .replace('kupeler', 'Küpeler');
    
    title = `${kategoriAdi} | Gümüş Mağaza`;
    description = `925 ayar gümüş ${kategoriAdi.toLowerCase()} koleksiyonumuzu inceleyin. El yapımı, özel tasarım modeller.`;
  }
  
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      url: '/urunler',
    },
  };
}

// Kategorileri getir
async function getCategories() {
  try {
    const categories = await getOrSet(
      CACHE_KEYS.CATEGORIES,
      async () => {
        return await prisma.category.findMany({
          orderBy: { order: 'asc' },
        });
      },
      CACHE_TTL.MEDIUM
    );
    
    return categories;
  } catch (error) {
    console.error('Kategoriler getirilirken hata:', error);
    return [];
  }
}

// Ürünleri getir
async function getProducts(searchParams: SearchParams) {
  const page = parseInt(searchParams.sayfa || '1');
  const perPage = 12;
  const skip = (page - 1) * perPage;
  
  const kategori = searchParams.kategori;
  const siralama = searchParams.siralama || 'yeni';
  const fiyatMin = searchParams.fiyat_min ? parseFloat(searchParams.fiyat_min) : undefined;
  const fiyatMax = searchParams.fiyat_max ? parseFloat(searchParams.fiyat_max) : undefined;
  
  try {
    // Cache key oluştur
    const cacheKey = `${CACHE_KEYS.PRODUCTS_LIST}:${kategori || 'all'}:${siralama}:${page}:${fiyatMin || 0}:${fiyatMax || 0}`;
    
    const result = await getOrSet(
      cacheKey,
      async () => {
        // Where koşulları
        type WhereClause = {
          isActive: boolean;
          category?: {
            slug: string;
          };
          price?: {
            gte?: number;
            lte?: number;
          };
        };
        
        const where: WhereClause = {
          isActive: true,
        };
        
        // Kategori filtresi
        if (kategori) {
          where.category = {
            slug: kategori,
          };
        }
        
        // Fiyat aralığı filtresi
        if (fiyatMin !== undefined || fiyatMax !== undefined) {
          where.price = {};
          if (fiyatMin !== undefined) where.price.gte = fiyatMin;
          if (fiyatMax !== undefined) where.price.lte = fiyatMax;
        }
        
        // Sıralama
        type OrderByClause = 
          | { createdAt: 'desc' | 'asc' }
          | { price: 'desc' | 'asc' }
          | { featured: 'desc' | 'asc' };
        
        let orderBy: OrderByClause = { createdAt: 'desc' }; // Varsayılan: Yeni eklenenler
        
        if (siralama === 'fiyat-artan') {
          orderBy = { price: 'asc' };
        } else if (siralama === 'fiyat-azalan') {
          orderBy = { price: 'desc' };
        } else if (siralama === 'populer') {
          orderBy = { featured: 'desc' };
        }
        
        // Ürünleri getir
        const [products, totalCount] = await Promise.all([
          prisma.product.findMany({
            where,
            include: {
              category: true,
            },
            orderBy,
            take: perPage,
            skip,
          }),
          prisma.product.count({ where }),
        ]);
        
        // Prisma Decimal tipini number'a çevir
        const formattedProducts: ProductWithCategory[] = products.map(p => ({
          ...p,
          price: Number(p.price),
          oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
        }));
        
        return {
          products: formattedProducts,
          totalCount,
          totalPages: Math.ceil(totalCount / perPage),
        };
      },
      CACHE_TTL.SHORT
    );
    
    return result;
  } catch (error) {
    console.error('Ürünler getirilirken hata:', error);
    return {
      products: [],
      totalCount: 0,
      totalPages: 0,
    };
  }
}

// Ana Sayfa Component
export default async function UrunlerPage({ searchParams }: PageProps) {
  // Next.js 15'te searchParams Promise döner, await ile kullan
  const resolvedSearchParams = await searchParams;
  
  const [categories, productsData] = await Promise.all([
    getCategories(),
    getProducts(resolvedSearchParams),
  ]);
  
  const { products, totalCount, totalPages } = productsData;
  const currentPage = parseInt(resolvedSearchParams.sayfa || '1');
  const currentSort = resolvedSearchParams.siralama || 'yeni';
  const currentCategory = resolvedSearchParams.kategori;
  
  // URL builder fonksiyonu
  const buildUrl = (params: Partial<SearchParams>) => {
    const newParams = new URLSearchParams();
    
    const merged = { ...resolvedSearchParams, ...params };
    
    if (merged.kategori) newParams.set('kategori', merged.kategori);
    if (merged.siralama) newParams.set('siralama', merged.siralama);
    if (merged.sayfa && merged.sayfa !== '1') newParams.set('sayfa', merged.sayfa);
    if (merged.fiyat_min) newParams.set('fiyat_min', merged.fiyat_min);
    if (merged.fiyat_max) newParams.set('fiyat_max', merged.fiyat_max);
    
    const queryString = newParams.toString();
    return `/urunler${queryString ? `?${queryString}` : ''}`;
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-medium">Ürünler</span>
        </nav>
        
        {/* Başlık ve İstatistik */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
            {currentCategory ? (
              categories.find(c => c.slug === currentCategory)?.name || 'Ürünler'
            ) : (
              'Tüm Ürünler'
            )}
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            {totalCount} ürün bulundu
          </p>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Filtreler */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 sticky top-24">
              {/* Kategoriler */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                  Kategoriler
                </h3>
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="/urunler"
                      className={`block px-4 py-2 rounded-lg transition-colors ${
                        !currentCategory
                          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      Tümü
                    </Link>
                  </li>
                  {categories.map((category) => (
                    <li key={category.id}>
                      <Link
                        href={buildUrl({ kategori: category.slug, sayfa: '1' })}
                        className={`block px-4 py-2 rounded-lg transition-colors ${
                          currentCategory === category.slug
                            ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Fiyat Aralığı */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                  Fiyat Aralığı
                </h3>
                <div className="space-y-2">
                  <Link
                    href={buildUrl({ fiyat_min: undefined, fiyat_max: undefined, sayfa: '1' })}
                    className="block px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Tümü
                  </Link>
                  <Link
                    href={buildUrl({ fiyat_min: '0', fiyat_max: '500', sayfa: '1' })}
                    className="block px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    0₺ - 500₺
                  </Link>
                  <Link
                    href={buildUrl({ fiyat_min: '500', fiyat_max: '1000', sayfa: '1' })}
                    className="block px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    500₺ - 1.000₺
                  </Link>
                  <Link
                    href={buildUrl({ fiyat_min: '1000', fiyat_max: '2000', sayfa: '1' })}
                    className="block px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    1.000₺ - 2.000₺
                  </Link>
                  <Link
                    href={buildUrl({ fiyat_min: '2000', fiyat_max: undefined, sayfa: '1' })}
                    className="block px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    2.000₺ ve üzeri
                  </Link>
                </div>
              </div>
            </div>
          </aside>
          
          {/* Ana İçerik */}
          <main className="flex-1">
            {/* Sıralama */}
            <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <span>Sıralama:</span>
                <SortSelect currentSort={currentSort} />
              </div>
            </div>
            
            {/* Ürün Grid */}
            {products.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <svg className="w-16 h-16 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  Ürün Bulunamadı
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  Seçtiğiniz kriterlere uygun ürün bulunmamaktadır.
                </p>
                <Link
                  href="/urunler"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                >
                  Tüm Ürünleri Görüntüle
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex justify-center items-center gap-2">
                    {/* Önceki Sayfa */}
                    {currentPage > 1 && (
                      <Link
                        href={buildUrl({ sayfa: String(currentPage - 1) })}
                        className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        Önceki
                      </Link>
                    )}
                    
                    {/* Sayfa Numaraları */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                      // İlk 3, son 3 ve mevcut sayfa civarını göster
                      if (
                        pageNum === 1 ||
                        pageNum === totalPages ||
                        (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                      ) {
                        return (
                          <Link
                            key={pageNum}
                            href={buildUrl({ sayfa: String(pageNum) })}
                            className={`px-4 py-2 rounded-lg transition-colors ${
                              pageNum === currentPage
                                ? 'bg-primary-600 text-white'
                                : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                          >
                            {pageNum}
                          </Link>
                        );
                      } else if (
                        pageNum === currentPage - 2 ||
                        pageNum === currentPage + 2
                      ) {
                        return <span key={pageNum} className="px-2">...</span>;
                      }
                      return null;
                    })}
                    
                    {/* Sonraki Sayfa */}
                    {currentPage < totalPages && (
                      <Link
                        href={buildUrl({ sayfa: String(currentPage + 1) })}
                        className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        Sonraki
                      </Link>
                    )}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}