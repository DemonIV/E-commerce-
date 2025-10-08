import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * Favori ürünleri getir
 * POST /api/products/favorites
 * Body: { productIds: string[] }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productIds } = body;

    console.log('🔵 Favorites API çağrıldı:', productIds);

    // Validation
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      console.log('⚠️ Geçersiz productIds:', productIds);
      return NextResponse.json(
        { error: 'Geçersiz ürün ID listesi', products: [] },
        { status: 400 }
      );
    }

    // Ürünleri veritabanından çek
    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
      include: {
        category: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('✅ Database\'den ürünler geldi:', products.length);

    // Decimal'leri number'a dönüştür
    const formattedProducts = products.map((product) => ({
      ...product,
      price: Number(product.price),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
    }));

    return NextResponse.json({
      success: true,
      products: formattedProducts,
      total: formattedProducts.length,
    });
  } catch (error) {
    console.error('❌ Favorites API hatası:', error);
    return NextResponse.json(
      { 
        error: 'Favoriler yüklenirken bir hata oluştu',
        details: error instanceof Error ? error.message : 'Unknown error',
        products: [] 
      },
      { status: 500 }
    );
  }
} 