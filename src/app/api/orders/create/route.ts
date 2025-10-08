// src/app/api/orders/create/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkoutSchema } from '@/lib/validations/checkout';

// Sipariş numarası oluştur
function generateOrderNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  return `ORD-${year}${month}${day}-${random}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Form verilerini validate et
    const validatedData = checkoutSchema.parse({
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      address: body.address,
      city: body.city,
      district: body.district,
      zipCode: body.zipCode || '',
      notes: body.notes || '',
    });
    
    // Sepet kontrolü
    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: 'Sepet boş' },
        { status: 400 }
      );
    }
    
    // Ürünleri database'den doğrula
    const productIds = body.items.map((item: { id: string }) => item.id);
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
      },
    });
    
    if (products.length !== body.items.length) {
      return NextResponse.json(
        { error: 'Bazı ürünler bulunamadı' },
        { status: 400 }
      );
    }
    
    // Stok kontrolü
    for (const item of body.items) {
      const product = products.find((p) => p.id === item.id);
      if (!product || product.stock < item.quantity) {
        return NextResponse.json(
          { error: `${product?.name || 'Ürün'} stokta yeterli miktarda yok` },
          { status: 400 }
        );
      }
    }
    
    // Sipariş numarası oluştur (unique olana kadar dene)
    let orderNumber = generateOrderNumber();
    let existingOrder = await prisma.order.findUnique({
      where: { orderNumber },
    });
    
    while (existingOrder) {
      orderNumber = generateOrderNumber();
      existingOrder = await prisma.order.findUnique({
        where: { orderNumber },
      });
    }
    
    // Transaction ile sipariş oluştur
    const order = await prisma.$transaction(async (tx) => {
      // Sipariş oluştur
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerName: validatedData.customerName,
          customerEmail: validatedData.customerEmail,
          customerPhone: validatedData.customerPhone,
          address: validatedData.address,
          city: validatedData.city,
          district: validatedData.district,
          zipCode: validatedData.zipCode || null,
          subtotal: body.subtotal,
          shippingCost: body.shippingCost,
          total: body.total,
          paymentMethod: 'pending', // Ödeme yöntemi sonra belirlenecek
          paymentStatus: 'pending',
          status: 'pending',
          items: {
            create: body.items.map((item: { id: string; quantity: number; price: number }) => ({
              productId: item.id,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
      
      // Stokları güncelle
      for (const item of body.items) {
        await tx.product.update({
          where: { id: item.id },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }
      
      return newOrder;
    });
    
    // TODO: E-posta gönderimi (nodemailer ile)
    // await sendOrderConfirmationEmail(order);
    
    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
    });
  } catch (error) {
    console.error('Sipariş oluşturma hatası:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Sipariş oluşturulurken bir hata oluştu' },
      { status: 500 }
    );
  }
}