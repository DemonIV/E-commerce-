import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * Kullanıcının siparişlerini getir
 * GET /api/orders
 * 
 * TODO: Auth eklendiğinde kullanıcı ID'sine göre filtrele
 */
export async function GET(request: NextRequest) {
  try {
    // TODO: Session'dan kullanıcı ID'si al
    // const userId = await getUserIdFromSession(request);
    
    // Şimdilik tüm siparişleri getir (demo için)
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50, // Son 50 sipariş
    });

    // Decimal'leri number'a dönüştür
    const formattedOrders = orders.map((order) => ({
      ...order,
      subtotal: Number(order.subtotal),
      shippingCost: Number(order.shippingCost),
      total: Number(order.total),
      items: order.items.map((item) => ({
        ...item,
        price: Number(item.price),
      })),
    }));

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
      total: formattedOrders.length,
    });
  } catch (error) {
    console.error('❌ Orders API hatası:', error);
    return NextResponse.json(
      { 
        error: 'Siparişler yüklenirken bir hata oluştu',
        orders: [] 
      },
      { status: 500 }
    );
  }
}