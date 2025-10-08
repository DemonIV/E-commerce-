// src/app/hesabim/siparislerim/page.tsx
import { Metadata } from 'next';
import prisma from '@/lib/prisma';
import OrdersList from '@/components/account/OrdersList';

export const metadata: Metadata = {
  title: 'Siparişlerim | Gümüş Mağaza',
  description: 'Sipariş geçmişinizi görüntüleyin.',
  robots: 'noindex, nofollow',
};

// Siparişleri getir (email ile - gerçek auth olunca user ID'ye göre olacak)
async function getOrders() {
  try {
    // TODO: Gerçek auth olunca user ID'ye göre çek
    // Şimdilik son 10 siparişi göster
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });
    
    // Prisma Decimal → number dönüşümü
    return orders.map((order) => ({
      ...order,
      subtotal: Number(order.subtotal),
      shippingCost: Number(order.shippingCost),
      total: Number(order.total),
      items: order.items.map((item) => ({
        ...item,
        price: Number(item.price),
        product: {
          ...item.product,
          price: Number(item.product.price),
          oldPrice: item.product.oldPrice ? Number(item.product.oldPrice) : null,
        },
      })),
    }));
  } catch (error) {
    console.error('Siparişler getirme hatası:', error);
    return [];
  }
}

export default async function OrdersPage() {
  const orders = await getOrders();
  
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Siparişlerim
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Tüm siparişlerinizi buradan takip edebilirsiniz
        </p>
      </div>
      
      <OrdersList orders={orders} />
    </div>
  );
}