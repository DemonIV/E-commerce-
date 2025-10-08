import { PrismaClient } from '@prisma/client';

// Global Prisma instance tanımı (TypeScript için)
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// Prisma Client Options - Performans ve log ayarları
const prismaClientOptions = {
  log: process.env.NODE_ENV === 'development'                                                                             
    ? ['query', 'error', 'warn'] as const                                                           
    : ['error'] as const,
  
  // Bağlantı havuzu ayarları (PostgreSQL için optimize)
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
};

// Singleton pattern - Development'ta hot-reload sorununu önler
// Production'da tek instance kullanır
const prisma = global.prisma || new PrismaClient(prismaClientOptions);

if (process.env.NODE_ENV === 'development') {
  // Development'ta global'e kaydet
  // Hot-reload'da yeni instance oluşturmayı önler
  global.prisma = prisma;
}

// Graceful shutdown - Process sonlandığında bağlantıyı kapat
if (process.env.NODE_ENV === 'production') {
  process.on('beforeExit', async () => {
    await prisma.$disconnect();
  });
}

/**
 * Database bağlantı testi
 * Uygulama başlangıcında veya health-check için kullanılabilir
 */
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ PostgreSQL bağlantısı başarılı');
    return true;
  } catch (error) {
    console.error('❌ PostgreSQL bağlantı hatası:', error);
    return false;
  }
}

/**
 * Transaction helper - Güvenli transaction işlemleri
 * Örnek: await withTransaction(async (tx) => { ... })
 */
export async function withTransaction<T>(
  callback: (prisma: PrismaClient) => Promise<T>
): Promise<T> {
  try {
    return await prisma.$transaction(async (tx) => {
      return await callback(tx as PrismaClient);
    });
  } catch (error) {
    console.error('Transaction hatası:', error);
    throw error;
  }
}

/**
 * Pagination helper - Sayfalama için kullanışlı yardımcı
 */
export function getPaginationParams(page: number = 1, limit: number = 12) {
  const skip = (page - 1) * limit;
  return {
    skip,
    take: limit,
  };
}

/**
 * Total pages hesaplama
 */
export function getTotalPages(totalCount: number, limit: number = 12): number {
  return Math.ceil(totalCount / limit);
}

// Default export - Tüm projede kullanılacak
export default prisma;