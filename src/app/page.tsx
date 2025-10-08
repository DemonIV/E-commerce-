import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowRight, FiTruck, FiShield, FiAward } from 'react-icons/fi';
import type { Metadata } from 'next';
import prisma from '@/lib/prisma';
import ProductCard from '@/components/product/ProductCard';
import ThemeSelector from '@/components/theme/ThemeSelector';

// SEO Metadata - Ana sayfa için özel
export const metadata: Metadata = {
  title: '925 Ayar Gümüş Takılar - Kolyeler, Yüzükler, Bileklikler',
  description:
    'Türk malı 925 ayar gümüş takılar. El işçiliği kolyeler, yüzükler, bileklikler ve küpeler. Ücretsiz kargo, güvenli alışveriş.',
  openGraph: {
    title: '925 Ayar Gümüş Takılar - Kolyeler, Yüzükler, Bileklikler',
    description:
      'Türk malı 925 ayar gümüş takılar. El işçiliği kolyeler, yüzükler, bileklikler ve küpeler.',
  },
};

// Kategoriler - Static data
const categories = [
  {
    id: '1',
    name: 'Kolyeler',
    slug: 'kolyeler',
    description: 'Şık ve zarif gümüş kolyeler',
    imageUrl: '/categories/kolyeler.jpg',
  },
  {
    id: '2',
    name: 'Yüzükler',
    slug: 'yuzukler',
    description: 'Özel tasarım gümüş yüzükler',
    imageUrl: '/categories/yuzukler.jpg',
  },
  {
    id: '3',
    name: 'Bileklikler',
    slug: 'bileklikler',
    description: 'Modern gümüş bileklikler',
    imageUrl: '/categories/bileklikler.jpg',
  },
  {
    id: '4',
    name: 'Küpeler',
    slug: 'kupeler',
    description: 'Zarif gümüş küpeler',
    imageUrl: '/categories/kupeler.jpg',
  },
];

// Özellikler
const features = [
  {
    icon: FiTruck,
    title: 'Ücretsiz Kargo',
    description: '500 TL ve üzeri alışverişlerde kargo bedava',
  },
  {
    icon: FiShield,
    title: 'Güvenli Alışveriş',
    description: '256-bit SSL ile güvenli ödeme',
  },
  {
    icon: FiAward,
    title: '925 Ayar Garantisi',
    description: 'Tüm ürünlerimiz 925 ayar gümüştür',
  },
];

/**
 * Öne çıkan ürünleri getir
 */
async function getFeaturedProducts() {
  try {
    const products = await prisma.product.findMany({
      where: {
        featured: true,
        isActive: true,
        stock: { gt: 0 },
      },
      include: {
        category: {
          select: {
            name: true,
          },
        },
      },
      take: 8,
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Decimal'ı number'a çevir (Prisma Decimal type)
    return products.map((product) => ({
      ...product,
      price: Number(product.price),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
    }));
  } catch (error) {
    console.error('Öne çıkan ürünler alınamadı:', error);
    return [];
  }
}

/**
 * Loading skeleton - Ürün kartları için
 */
function ProductSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="h-8 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

export default async function HomePage() {
  // Öne çıkan ürünleri al
  const featuredProducts = await getFeaturedProducts();

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/pattern.svg')] bg-repeat" />
        </div>

        <div className="relative container-custom py-20 md:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left content */}
            <div className="animate-slide-up">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                925 Ayar Gümüş
                <span className="block text-gray-400">Takılarınız Burada</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-xl">
                El işçiliği, Türk malı gümüş takılarla tarzınızı yansıtın. 
                Özel tasarımlar, uygun fiyatlar.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/urunler"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-gray-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Ürünleri İncele
                  <FiArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/kategori/kolyeler"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-gray-900 transition-all"
                >
                  Kolye Koleksiyonu
                </Link>
              </div>
            </div>

            {/* Right image - Opsiyonel */}
            <div className="hidden lg:block animate-slide-up animation-delay-200">
              <div className="relative aspect-square">
                <Image
                  src="/hero-image.jpg"
                  alt="Gümüş takılar"
                  fill
                  className="object-cover rounded-2xl"
                  priority
                />
              </div>
            </div>
          </div>

          {/* Tema seçici - Hero içinde */}
          <div className="mt-12 flex justify-center animate-fade-in animation-delay-400">
            <ThemeSelector />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-white border-b">
        <div className="container-custom">
          <div className="grid sm:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="flex items-start gap-4 animate-slide-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-gray-900" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kategoriler */}
      <section className="py-16 md:py-24 bg-gray-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Kategoriler
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Tarzınıza uygun gümüş takıları keşfedin
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/kategori/${category.slug}`}
                className="group relative aspect-square bg-white rounded-xl shadow-sm hover:shadow-xl transition-all overflow-hidden animate-scale-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Category image */}
                <div className="absolute inset-0">
                  <Image
                    src={category.imageUrl}
                    alt={category.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                </div>

                {/* Category info */}
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 className="text-xl font-bold mb-1">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-200 mb-3">
                    {category.description}
                  </p>
                  <span className="inline-flex items-center gap-2 text-sm font-medium group-hover:gap-3 transition-all">
                    İncele
                    <FiArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Öne Çıkan Ürünler */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Öne Çıkan Ürünler
              </h2>
              <p className="text-gray-600">
                En popüler ve beğenilen gümüş takılar
              </p>
            </div>
            <Link
              href="/urunler"
              className="hidden md:inline-flex items-center gap-2 text-gray-900 font-medium hover:gap-3 transition-all"
            >
              Tümünü Gör
              <FiArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Products Grid */}
          <Suspense
            fallback={
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            }
          >
            {featuredProducts.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="animate-slide-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <ProductCard
                      product={product}
                      priority={index < 4} // İlk 4 ürün priority
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  Henüz öne çıkan ürün bulunmuyor.
                </p>
                <Link
                  href="/urunler"
                  className="inline-flex items-center gap-2 mt-4 text-gray-900 font-medium hover:gap-3 transition-all"
                >
                  Tüm Ürünleri İncele
                  <FiArrowRight className="w-5 h-5" />
                </Link>
              </div>
            )}
          </Suspense>

          {/* Mobile "Tümünü Gör" button */}
          <div className="mt-8 text-center md:hidden">
            <Link
              href="/urunler"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
            >
              Tüm Ürünleri Gör
              <FiArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="container-custom text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            925 Ayar Gümüş Garantisi
          </h2>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Tüm ürünlerimiz %92.5 saflıkta gümüştür ve sertifikalıdır. 
            Türk malı, el işçiliği ile üretilmiştir.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/hakkimizda"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-gray-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Hakkımızda
            </Link>
            <Link
              href="/iletisim"
              className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-gray-900 transition-all"
            >
              İletişime Geç
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}