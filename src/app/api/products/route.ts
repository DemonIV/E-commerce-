import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * Favori ürünleri getir
 * POST /api/products/favorites
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productIds } = body;

    // Validation
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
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
    console.error('Favoriler API hatası:', error);
    return NextResponse.json(
      { 
        error: 'Favoriler yüklenirken bir hata oluştu',
        products: [] 
      },
      { status: 500 }
    );
  }
}