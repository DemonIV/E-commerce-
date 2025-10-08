// src/app/kategori/[kategori]/page.tsx
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getOrSet, CACHE_KEYS, CACHE_TTL } from '@/lib/cache';
import ProductCard from '@/components/product/ProductCard';
import SortSelect from '@/components/product/SortSelect';

// Tip tanımlamaları
type PageProps = {
  params: {
    kategori: string;
  };
  searchParams: {
    siralama?: string;
    sayfa?: string;
  };
};

type CategoryDetail = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  order: number;
};

type ProductWithCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  images: string[];
  featured: boolean;
  isActive: boolean;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
};

// SSG için static paths oluştur (4 kategori)
export async function generateStaticParams() {
  try {
    const categories = await prisma.category.findMany({
      select: { slug: true },
    });
    
    return categories.map((category) => ({
      kategori: category.slug,
    }));
  } catch (error) {
    console.error('generateStaticParams hatası:', error);
    return [
      { kategori: 'kolyeler' },
      { kategori: 'yuzukler' },
      { kategori: 'bileklikler' },
      { kategori: 'kupeler' },
    ];
  }
}

// SEO Metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  // Next.js 15'te params Promise döner
  const resolvedParams = await params;
  
  try {
    const category = await prisma.category.findUnique({
      where: { slug: resolvedParams.kategori },
    });
    
    if (!category) {
      return {
        title: 'Kategori Bulunamadı | Gümüş Mağaza',
      };
    }
    
    const title = `${category.name} | 925 Ayar Gümüş | Gümüş Mağaza`;
    const description = category.description || 
      `925 ayar gümüş ${category.name.toLowerCase()} koleksiyonumuzu keşfedin. El yapımı, özel tasarım modeller uygun fiyatlarla.`;
    
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'website',
        url: `/kategori/${category.slug}`,
        images: category.imageUrl ? [
          {
            url: category.imageUrl,
            width: 1200,
            height: 630,
            alt: category.name,
          },
        ] : [],
      },
    };
  } catch (error) {
    console.error('generateMetadata hatası:', error);
    return {
      title: 'Kategori | Gümüş Mağaza',
    };
  }
}

// Kategori detayını getir
async function getCategoryDetail(slug: string): Promise<CategoryDetail | null> {
  try {
    const cacheKey = `${CACHE_KEYS.CATEGORIES}:${slug}`;
    
    const category = await getOrSet(
      cacheKey,
      async () => {
        return await prisma.category.findUnique({
          where: { slug },
        });
      },
      CACHE_TTL.LONG
    );
    
    return category;
  } catch (error) {
    console.error('Kategori detayı getirme hatası:', error);
    return null;
  }
}

// Kategoriye ait ürünleri getir
async function getCategoryProducts(categorySlug: string, searchParams: PageProps['searchParams']) {
  const page = parseInt(searchParams.sayfa || '1');
  const perPage = 12;
  const skip = (page - 1) * perPage;
  const siralama = searchParams.siralama || 'yeni';
  
  try {
    // Cache key oluştur
    const cacheKey = `${CACHE_KEYS.PRODUCTS_LIST}:category:${categorySlug}:${siralama}:${page}`;
    
    const result = await getOrSet(
      cacheKey,
      async () => {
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
        
        // Where koşulu
        const where = {
          isActive: true,
          category: {
            slug: categorySlug,
          },
        };
        
        // Ürünleri ve toplam sayıyı getir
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
        
        // Prisma Decimal → number dönüşümü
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
    console.error('Kategori ürünleri getirme hatası:', error);
    return {
      products: [],
      totalCount: 0,
      totalPages: 0,
    };
  }
}

// Ana Component
export default async function CategoryPage({ params, searchParams }: PageProps) {
  // Next.js 15'te params ve searchParams Promise döner
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const [category, productsData] = await Promise.all([
    getCategoryDetail(resolvedParams.kategori),
    getCategoryProducts(resolvedParams.kategori, resolvedSearchParams),
  ]);
  
  // Kategori bulunamadıysa 404
  if (!category) {
    notFound();
  }
  
  const { products, totalCount, totalPages } = productsData;
  const currentPage = parseInt(resolvedSearchParams.sayfa || '1');
  const currentSort = resolvedSearchParams.siralama || 'yeni';
  
  // URL builder fonksiyonu
  const buildUrl = (params: Partial<PageProps['searchParams']>) => {
    const newParams = new URLSearchParams();
    
    const merged = { ...resolvedSearchParams, ...params };
    
    if (merged.siralama && merged.siralama !== 'yeni') {
      newParams.set('siralama', merged.siralama);
    }
    if (merged.sayfa && merged.sayfa !== '1') {
      newParams.set('sayfa', merged.sayfa);
    }
    
    const queryString = newParams.toString();
    return `/kategori/${category.slug}${queryString ? `?${queryString}` : ''}`;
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
          <Link href="/urunler" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Ürünler
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-medium">{category.name}</span>
        </nav>
        
        {/* Kategori Hero */}
        <div className="mb-12 relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-500 to-primary-700 dark:from-primary-600 dark:to-primary-900">
          <div className="absolute inset-0 opacity-10">
            {category.imageUrl && (
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                className="object-cover"
              />
            )}
          </div>
          
          <div className="relative z-10 px-8 py-16 md:py-24 text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-xl text-white/90 max-w-2xl mx-auto">
                {category.description}
              </p>
            )}
            <div className="mt-6 flex items-center justify-center gap-3 text-white/80">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>925 Ayar Gümüş</span>
              <span className="w-1 h-1 bg-white/50 rounded-full"></span>
              <span>Ücretsiz Kargo</span>
              <span className="w-1 h-1 bg-white/50 rounded-full"></span>
              <span>14 Gün İade</span>
            </div>
          </div>
        </div>
        
        {/* Ürün Sayısı ve Sıralama */}
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-lg text-slate-700 dark:text-slate-300">
              <strong className="font-semibold text-slate-900 dark:text-white">{totalCount}</strong> ürün bulundu
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600 dark:text-slate-400">
              Sıralama:
            </label>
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
              Henüz Ürün Eklenmemiş
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Bu kategoride şu anda ürün bulunmamaktadır.
            </p>
            <Link
              href="/urunler"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            >
              Diğer Ürünleri Görüntüle
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center items-center gap-2 flex-wrap">
                {/* Önceki Sayfa */}
                {currentPage > 1 && (
                  <Link
                    href={buildUrl({ sayfa: String(currentPage - 1) })}
                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </Link>
                )}
                
                {/* Sayfa Numaraları */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                  // İlk 2, son 2 ve mevcut sayfa civarını göster
                  if (
                    pageNum === 1 ||
                    pageNum === 2 ||
                    pageNum === totalPages - 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                  ) {
                    return (
                      <Link
                        key={pageNum}
                        href={buildUrl({ sayfa: String(pageNum) })}
                        className={`min-w-[40px] h-10 flex items-center justify-center rounded-lg transition-all ${
                          pageNum === currentPage
                            ? 'bg-primary-600 text-white font-semibold shadow-lg scale-105'
                            : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {pageNum}
                      </Link>
                    );
                  } else if (
                    pageNum === currentPage - 2 ||
                    pageNum === currentPage + 2 ||
                    pageNum === 3 ||
                    pageNum === totalPages - 2
                  ) {
                    return (
                      <span key={pageNum} className="px-2 text-slate-400">
                        ...
                      </span>
                    );
                  }
                  return null;
                })}
                
                {/* Sonraki Sayfa */}
                {currentPage < totalPages && (
                  <Link
                    href={buildUrl({ sayfa: String(currentPage + 1) })}
                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                )}
              </div>
            )}
          </>
        )}
        
        {/* Kategori Bilgilendirme */}
        <div className="mt-16 bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            {category.name} Hakkında
          </h2>
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {category.description || 
                `925 ayar gümüş ${category.name.toLowerCase()} koleksiyonumuzda el yapımı, özel tasarım modeller bulabilirsiniz. 
                Tüm ürünlerimiz kalite belgeli, orijinal tasarımlardır. Ücretsiz kargo ve 14 gün içinde koşulsuz iade garantisi ile güvenle alışveriş yapabilirsiniz.`
              }
            </p>
          </div>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
              <svg className="w-6 h-6 text-primary-600 dark:text-primary-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                  925 Ayar Garantisi
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Tüm ürünlerimiz 925 ayar gümüştür
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                  Ücretsiz Kargo
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Tüm siparişlerinizde kargo bizden
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
              <svg className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                  Kolay İade
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  14 gün içinde ücretsiz iade hakkı
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}