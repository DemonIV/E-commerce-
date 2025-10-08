// PayTR ödeme başlatma API endpoint'i - Next.js 15 uyumlu

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createPayTRToken, getPayTRIframeUrl } from '@/lib/paytr'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Gelen veriyi doğrula
    const {
      customerName,
      customerEmail,
      customerPhone,
      address,
      city,
      district,
      zipCode,
      items, // Sepet ürünleri
    } = body

    // Basit validasyon
    if (!customerName || !customerEmail || !customerPhone || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Eksik bilgiler var' },
        { status: 400 }
      )
    }

    // Toplam tutarı hesapla
    const subtotal = items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    )
    const shippingCost = subtotal >= 500 ? 0 : 29.90 // 500₺ üzeri ücretsiz kargo
    const total = subtotal + shippingCost

    // Benzersiz sipariş numarası oluştur
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // Siparişi veritabanına kaydet (PENDING durumunda)
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        address,
        city,
        district,
        zipCode: zipCode || '',
        subtotal,
        shippingCost,
        total,
        paymentMethod: 'paytr',
        paymentStatus: 'pending',
        status: 'pending',
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    })

    // PayTR ödeme token'ı oluştur
    const paymentData = {
      orderId: orderNumber,
      amount: Math.round(total * 100), // Kuruş cinsine çevir (299.90₺ = 29990 kuruş)
      customerName,
      customerEmail,
      customerPhone: customerPhone.replace(/\D/g, ''), // Sadece rakamlar
      customerAddress: `${address}, ${district}/${city}`,
      items: items.map((item: any) => ({
        name: item.name,
        price: Math.round(item.price * 100), // Kuruş cinsine çevir
        quantity: item.quantity,
      })),
    }

    const { token, error } = await createPayTRToken(paymentData)

    if (error) {
      return NextResponse.json({ error }, { status: 400 })
    }

    // Token'ı siparişe kaydet
    await prisma.order.update({
      where: { id: order.id },
      data: { paytrToken: token },
    })

    // PayTR iframe URL'sini döndür
    return NextResponse.json({
      success: true,
      orderNumber,
      paymentUrl: getPayTRIframeUrl(token!),
      token,
    })

  } catch (error) {
    console.error('Ödeme oluşturma hatası:', error)
    return NextResponse.json(
      { error: 'Ödeme işlemi başlatılamadı' },
      { status: 500 }
    )
  }
}