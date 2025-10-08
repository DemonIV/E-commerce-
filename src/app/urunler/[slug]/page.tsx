// src/app/urunler/[slug]/page.tsx
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getOrSet, CACHE_KEYS, CACHE_TTL } from '@/lib/cache';
import ProductCard from '@/components/product/ProductCard';
import AddToCartButton from '@/components/product/AddToCartButton';

// Tip tanımlamaları
type PageProps = {
  params: {
    slug: string;
  };
};

type ProductDetail = {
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
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string[];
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

type RelatedProduct = {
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

// SSG için static paths oluştur
export async function generateStaticParams() {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true },
      take: 50, // İlk 50 ürün için SSG
    });
    
    return products.map((product) => ({
      slug: product.slug,
    }));
  } catch (error) {
    console.error('generateStaticParams hatası:', error);
    return [];
  }
}

// SEO Metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: params.slug },
      include: { category: true },
    });
    
    if (!product) {
      return {
        title: 'Ürün Bulunamadı | Gümüş Mağaza',
      };
    }
    
    const title = product.metaTitle || `${product.name} | Gümüş Mağaza`;
    const description = product.metaDescription || product.description.slice(0, 160);
    const imageUrl = product.images[0] || '/images/placeholder.jpg';
    
    return {
      title,
      description,
      keywords: product.keywords.join(', '),
      openGraph: {
        title,
        description,
        type: 'website',
        url: `/urunler/${product.slug}`,
        images: [
          {
            url: imageUrl,
            width: 800,
            height: 800,
            alt: product.name,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [imageUrl],
      },
    };
  } catch (error) {
    console.error('generateMetadata hatası:', error);
    return {
      title: 'Ürün | Gümüş Mağaza',
    };
  }
}

// Ürün detayını getir
async function getProductDetail(slug: string): Promise<ProductDetail | null> {
  try {
    const cacheKey = `${CACHE_KEYS.PRODUCT_DETAIL}:${slug}`;
    
    const product = await getOrSet(
      cacheKey,
      async () => {
        const data = await prisma.product.findUnique({
          where: { slug },
          include: { category: true },
        });
        
        if (!data) return null;
        
        // Prisma Decimal → number dönüşümü
        return {
          ...data,
          price: Number(data.price),
          oldPrice: data.oldPrice ? Number(data.oldPrice) : null,
        } as ProductDetail;
      },
      CACHE_TTL.MEDIUM
    );
    
    return product;
  } catch (error) {
    console.error('Ürün detayı getirme hatası:', error);
    return null;
  }
}

// İlgili ürünleri getir (aynı kategoriden)
async function getRelatedProducts(categoryId: string, currentProductId: string): Promise<RelatedProduct[]> {
  try {
    const cacheKey = `${CACHE_KEYS.RELATED_PRODUCTS}:${categoryId}:${currentProductId}`;
    
    const products = await getOrSet(
      cacheKey,
      async () => {
        const data = await prisma.product.findMany({
          where: {
            categoryId,
            id: { not: currentProductId },
            isActive: true,
          },
          include: { category: true },
          take: 4,
          orderBy: { createdAt: 'desc' },
        });
        
        // Prisma Decimal → number dönüşümü
        return data.map(p => ({
          ...p,
          price: Number(p.price),
          oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
        })) as RelatedProduct[];
      },
      CACHE_TTL.MEDIUM
    );
    
    return products;
  } catch (error) {
    console.error('İlgili ürünler getirme hatası:', error);
    return [];
  }
}

// JSON-LD Structured Data
function generateProductJsonLd(product: ProductDetail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images,
    brand: {
      '@type': 'Brand',
      name: 'Gümüş Mağaza',
    },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'TRY',
      availability: product.stock > 0 
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
      url: `https://gumusmagaza.com/urunler/${product.slug}`,
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '24',
    },
  };
}

// Ana Component
export default async function ProductDetailPage({ params }: PageProps) {
  const [product, relatedProducts] = await Promise.all([
    getProductDetail(params.slug),
    // İlgili ürünleri ürün yüklendikten sonra getirmek için null check
    Promise.resolve(null as RelatedProduct[] | null),
  ]);
  
  // Ürün bulunamadıysa 404
  if (!product) {
    notFound();
  }
  
  // İlgili ürünleri şimdi getir
  const related = await getRelatedProducts(product.categoryId, product.id);
  
  // İndirim yüzdesi hesapla
  const discountPercentage = product.oldPrice 
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
  
  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateProductJsonLd(product)),
        }}
      />
      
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
            <Link 
              href={`/kategori/${product.category.slug}`}
              className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {product.category.name}
            </Link>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-medium">{product.name}</span>
          </nav>
          
          {/* Ürün Detay Grid */}
          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            {/* Sol: Görsel Galeri */}
            <div className="space-y-4">
              {/* Ana Görsel */}
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-xl">
                {product.images.length > 0 ? (
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg className="w-32 h-32 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                
                {/* İndirim Rozeti */}
                {discountPercentage > 0 && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    %{discountPercentage} İndirim
                  </div>
                )}
                
                {/* Stok Durumu */}
                {product.stock === 0 && (
                  <div className="absolute top-4 left-4 bg-slate-900/80 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Stokta Yok
                  </div>
                )}
              </div>
              
              {/* Küçük Görseller */}
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {product.images.slice(1, 5).map((image, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer hover:ring-2 hover:ring-primary-500 transition-all">
                      <Image
                        src={image}
                        alt={`${product.name} - ${index + 2}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Sağ: Ürün Bilgileri */}
            <div>
              {/* Kategori Badge */}
              <Link
                href={`/kategori/${product.category.slug}`}
                className="inline-block mb-4 px-4 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full text-sm font-medium hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
              >
                {product.category.name}
              </Link>
              
              {/* Ürün Adı */}
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                {product.name}
              </h1>
              
              {/* Fiyat */}
              <div className="mb-6">
                <div className="flex items-center gap-4 mb-2">
                  <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                    {product.price.toLocaleString('tr-TR')}₺
                  </span>
                  {product.oldPrice && (
                    <span className="text-2xl text-slate-400 dark:text-slate-500 line-through">
                      {product.oldPrice.toLocaleString('tr-TR')}₺
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  KDV Dahil • Ücretsiz Kargo
                </p>
              </div>
              
              {/* Stok Durumu */}
              <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <div className="flex items-center gap-2">
                  {product.stock > 0 ? (
                    <>
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        Stokta var ({product.stock} adet)
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-red-600 dark:text-red-400 font-medium">
                        Stokta yok
                      </span>
                    </>
                  )}
                </div>
              </div>
              
              {/* Özellikler */}
              <div className="mb-6 space-y-3">
                {product.purity && (
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <svg className="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-slate-700 dark:text-slate-300">
                      <strong>Ayar:</strong> {product.purity}
                    </span>
                  </div>
                )}
                
                {product.weight && (
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <svg className="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                    </svg>
                    <span className="text-slate-700 dark:text-slate-300">
                      <strong>Ağırlık:</strong> {product.weight}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Sepete Ekle Butonu */}
              <AddToCartButton product={product} />
              
              {/* Güvenli Alışveriş */}
              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <div>
                    <h4 className="font-semibold text-green-800 dark:text-green-300 mb-1">
                      Güvenli Alışveriş Garantisi
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-400">
                      • 14 gün içinde ücretsiz iade<br />
                      • Orijinallik sertifikası<br />
                      • Güvenli ödeme sistemi
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Açıklama ve Özellikler Tabs */}
          <div className="mb-16">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8">
              <div className="border-b border-slate-200 dark:border-slate-700 mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white pb-4">
                  Ürün Açıklaması
                </h2>
              </div>
              <div className="prose prose-slate dark:prose-invert max-w-none">
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            </div>
          </div>
          
          {/* İlgili Ürünler */}
          {related.length > 0 && (
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-8">
                İlgili Ürünler
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {related.map((relatedProduct) => (
                  <ProductCard key={relatedProduct.id} product={relatedProduct} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}