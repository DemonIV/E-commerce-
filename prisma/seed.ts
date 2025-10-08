// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Veritabanı seed başlıyor...');

  // Kategorileri oluştur
  const categories = [
    {
      name: 'Kolyeler',
      slug: 'kolyeler',
      description: '925 ayar gümüş kolyeler. Zarif ve şık tasarımlar.',
      order: 1,
    },
    {
      name: 'Yüzükler',
      slug: 'yuzukler',
      description: '925 ayar gümüş yüzükler. Her tarza uygun modeller.',
      order: 2,
    },
    {
      name: 'Bileklikler',
      slug: 'bileklikler',
      description: '925 ayar gümüş bileklikler. Modern ve klasik tasarımlar.',
      order: 3,
    },
    {
      name: 'Küpeler',
      slug: 'kupeler',
      description: '925 ayar gümüş küpeler. Günlük ve özel günler için.',
      order: 4,
    },
  ];

  console.log('📦 Kategoriler oluşturuluyor...');
  
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }

  console.log('✅ Kategoriler oluşturuldu!');

  // Kategorileri tekrar getir
  const kolyeler = await prisma.category.findUnique({ where: { slug: 'kolyeler' } });
  const yuzukler = await prisma.category.findUnique({ where: { slug: 'yuzukler' } });
  const bileklikler = await prisma.category.findUnique({ where: { slug: 'bileklikler' } });
  const kupeler = await prisma.category.findUnique({ where: { slug: 'kupeler' } });

  // Ürünleri oluştur
  console.log('📦 Ürünler oluşturuluyor...');

  const products = [
    // Kolyeler
    {
      name: 'Kalp Motifli Gümüş Kolye',
      slug: 'kalp-motifli-gumus-kolye',
      description: '925 ayar gümüşten üretilmiş kalp motifli zarif kolye. El işçiliği ile özenle hazırlanmıştır. Her gün rahatlıkla kullanabileceğiniz şık bir tasarım.',
      price: 299.99,
      oldPrice: 399.99,
      stock: 15,
      weight: '4.2 gram',
      purity: '925 Ayar',
      images: ['/images/kolye-1.jpg', '/images/kolye-1-2.jpg'],
      categoryId: kolyeler?.id || '',
      featured: true,
      metaTitle: 'Kalp Motifli 925 Ayar Gümüş Kolye',
      metaDescription: 'El işçiliği ile hazırlanmış kalp motifli gümüş kolye. 925 ayar, ücretsiz kargo.',
      keywords: ['gümüş kolye', 'kalp kolye', '925 ayar', 'kadın kolyesi'],
    },
    {
      name: 'Zincir Detaylı Gümüş Kolye',
      slug: 'zincir-detayli-gumus-kolye',
      description: 'İnce zincir detayı ile dikkat çeken modern tasarım kolye. 925 ayar gümüş, her kombine uyum sağlar.',
      price: 349.99,
      stock: 20,
      weight: '5.1 gram',
      purity: '925 Ayar',
      images: ['/images/kolye-2.jpg'],
      categoryId: kolyeler?.id || '',
      featured: true,
      keywords: ['gümüş kolye', 'zincir kolye', 'modern kolye'],
    },
    {
      name: 'Ay Yıldız Gümüş Kolye',
      slug: 'ay-yildiz-gumus-kolye',
      description: 'Ay ve yıldız motifli özel tasarım gümüş kolye. Türk bayrağını temsil eden sembolik bir takı.',
      price: 279.99,
      oldPrice: 349.99,
      stock: 12,
      weight: '3.8 gram',
      purity: '925 Ayar',
      images: ['/images/kolye-3.jpg'],
      categoryId: kolyeler?.id || '',
      keywords: ['ay yıldız kolye', 'türk bayrağı', 'gümüş kolye'],
    },

    // Yüzükler
    {
      name: 'Solitaire Gümüş Yüzük',
      slug: 'solitaire-gumus-yuzuk',
      description: 'Tek taş detaylı klasik solitaire yüzük. 925 ayar gümüş, zarif ve şık bir tasarım.',
      price: 249.99,
      stock: 25,
      weight: '3.5 gram',
      purity: '925 Ayar',
      images: ['/images/yuzuk-1.jpg'],
      categoryId: yuzukler?.id || '',
      featured: true,
      keywords: ['solitaire yüzük', 'gümüş yüzük', 'tek taş yüzük'],
    },
    {
      name: 'Örgü Desenli Gümüş Yüzük',
      slug: 'orgu-desenli-gumus-yuzuk',
      description: 'El örgüsü desenli özgün tasarım yüzük. Günlük kullanım için ideal.',
      price: 189.99,
      oldPrice: 249.99,
      stock: 30,
      weight: '4.0 gram',
      purity: '925 Ayar',
      images: ['/images/yuzuk-2.jpg'],
      categoryId: yuzukler?.id || '',
      keywords: ['örgü yüzük', 'desenli yüzük', 'gümüş yüzük'],
    },
    {
      name: 'Minimal Gümüş Yüzük',
      slug: 'minimal-gumus-yuzuk',
      description: 'Sade ve şık minimal tasarım yüzük. Her kombine uyum sağlar.',
      price: 159.99,
      stock: 40,
      weight: '2.8 gram',
      purity: '925 Ayar',
      images: ['/images/yuzuk-3.jpg'],
      categoryId: yuzukler?.id || '',
      featured: true,
      keywords: ['minimal yüzük', 'sade yüzük', 'gümüş yüzük'],
    },

    // Bileklikler
    {
      name: 'Halka Detaylı Gümüş Bileklik',
      slug: 'halka-detayli-gumus-bileklik',
      description: 'Birbirine bağlı halka detayları ile modern bir tasarım. 925 ayar gümüş bileklik.',
      price: 399.99,
      stock: 18,
      weight: '8.5 gram',
      purity: '925 Ayar',
      images: ['/images/bileklik-1.jpg'],
      categoryId: bileklikler?.id || '',
      featured: true,
      keywords: ['halka bileklik', 'gümüş bileklik', 'modern bileklik'],
    },
    {
      name: 'İnce Zincir Gümüş Bileklik',
      slug: 'ince-zincir-gumus-bileklik',
      description: 'İnce ve zarif zincir detaylı bileklik. Her yaşa uygun klasik bir tasarım.',
      price: 279.99,
      oldPrice: 329.99,
      stock: 22,
      weight: '5.2 gram',
      purity: '925 Ayar',
      images: ['/images/bileklik-2.jpg'],
      categoryId: bileklikler?.id || '',
      keywords: ['ince bileklik', 'zincir bileklik', 'gümüş bileklik'],
    },

    // Küpeler
    {
      name: 'Halka Gümüş Küpe',
      slug: 'halka-gumus-kupe',
      description: 'Klasik halka küpe modeli. 925 ayar gümüş, günlük kullanım için ideal.',
      price: 199.99,
      stock: 35,
      weight: '3.0 gram',
      purity: '925 Ayar',
      images: ['/images/kupe-1.jpg'],
      categoryId: kupeler?.id || '',
      featured: true,
      keywords: ['halka küpe', 'gümüş küpe', 'klasik küpe'],
    },
    {
      name: 'Damla Motifli Gümüş Küpe',
      slug: 'damla-motifli-gumus-kupe',
      description: 'Damla şeklinde zarif küpe. Özel günler için mükemmel bir seçim.',
      price: 249.99,
      oldPrice: 299.99,
      stock: 28,
      weight: '4.5 gram',
      purity: '925 Ayar',
      images: ['/images/kupe-2.jpg'],
      categoryId: kupeler?.id || '',
      keywords: ['damla küpe', 'zarif küpe', 'gümüş küpe'],
    },
    {
      name: 'Minimal Saplama Küpe',
      slug: 'minimal-saplama-kupe',
      description: 'Sade ve şık saplama küpe. Her gün rahatlıkla kullanabilirsiniz.',
      price: 149.99,
      stock: 45,
      weight: '1.8 gram',
      purity: '925 Ayar',
      images: ['/images/kupe-3.jpg'],
      categoryId: kupeler?.id || '',
      featured: true,
      keywords: ['saplama küpe', 'minimal küpe', 'günlük küpe'],
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
  }

  console.log('✅ Ürünler oluşturuldu!');
  console.log(`📊 Toplam ${categories.length} kategori ve ${products.length} ürün eklendi.`);
}

main()
  .catch((e) => {
    console.error('❌ Seed hatası:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });