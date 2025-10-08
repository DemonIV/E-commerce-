// src/app/siparis/[orderNumber]/page.tsx
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import Image from 'next/image';

type PageProps = {
  params: {
    orderNumber: string;
  };
};

// SEO Metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  
  return {
    title: `Sipariş ${resolvedParams.orderNumber} | Gümüş Mağaza`,
    description: 'Siparişiniz başarıyla alındı.',
    robots: 'noindex, nofollow',
  };
}

// Sipariş detayını getir
async function getOrderDetails(orderNumber: string) {
  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    if (!order) return null;
    
    // Prisma Decimal → number dönüşümü
    return {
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
    };
  } catch (error) {
    console.error('Sipariş detayı getirme hatası:', error);
    return null;
  }
}

// Sipariş Onay Sayfası
export default async function OrderConfirmationPage({ params }: PageProps) {
  const resolvedParams = await params;
  const order = await getOrderDetails(resolvedParams.orderNumber);
  
  // Sipariş bulunamazsa 404
  if (!order) {
    notFound();
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Başarı Mesajı */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="w-24 h-24 mx-auto mb-6 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Siparişiniz Alındı!
          </h1>
          
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">
            Siparişiniz başarıyla oluşturuldu. En kısa sürede hazırlayıp kargoya vereceğiz.
          </p>
          
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Sipariş Numaranız:
            </span>
            <span className="text-xl font-bold text-primary-600 dark:text-primary-400">
              {order.orderNumber}
            </span>
          </div>
        </div>
        
        {/* Sipariş Detayları */}
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
          {/* Sol: Teslimat Bilgileri */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Teslimat Bilgileri
            </h2>
            
            <div className="space-y-3 text-slate-700 dark:text-slate-300">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Ad Soyad</p>
                <p className="font-semibold">{order.customerName}</p>
              </div>
              
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">E-posta</p>
                <p className="font-semibold">{order.customerEmail}</p>
              </div>
              
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Telefon</p>
                <p className="font-semibold">{order.customerPhone}</p>
              </div>
              
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Adres</p>
                <p className="font-semibold">
                  {order.address}<br />
                  {order.district} / {order.city}
                  {order.zipCode && ` - ${order.zipCode}`}
                </p>
              </div>
            </div>
          </div>
          
          {/* Sağ: Ödeme Bilgileri */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              Sipariş Özeti
            </h2>
            
            <div className="space-y-3">
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span>Ara Toplam</span>
                <span className="font-semibold">{order.subtotal.toLocaleString('tr-TR')}₺</span>
              </div>
              
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span>Kargo</span>
                {order.shippingCost === 0 ? (
                  <span className="font-semibold text-green-600 dark:text-green-400">ÜCRETSİZ</span>
                ) : (
                  <span className="font-semibold">{order.shippingCost.toLocaleString('tr-TR')}₺</span>
                )}
              </div>
              
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between text-lg font-bold text-slate-900 dark:text-white">
                  <span>Toplam</span>
                  <span className="text-2xl text-primary-600 dark:text-primary-400">
                    {order.total.toLocaleString('tr-TR')}₺
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  KDV Dahil
                </p>
              </div>
              
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Durum:</span>
                  <span className="px-3 py-1 bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-full font-medium">
                    {order.status === 'pending' && 'Beklemede'}
                    {order.status === 'processing' && 'Hazırlanıyor'}
                    {order.status === 'shipped' && 'Kargoda'}
                    {order.status === 'delivered' && 'Teslim Edildi'}
                    {order.status === 'cancelled' && 'İptal'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sipariş Ürünleri */}
        <div className="max-w-4xl mx-auto mt-8">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
              Sipariş Edilen Ürünler
            </h2>
            
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700">
                    {item.product.images[0] && (
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                      {item.product.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {item.quantity} adet × {item.price.toLocaleString('tr-TR')}₺
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                      {(item.price * item.quantity).toLocaleString('tr-TR')}₺
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Bilgilendirme ve Butonlar */}
        <div className="max-w-4xl mx-auto mt-8">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                  Sonraki Adımlar
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
                  <li>• Sipariş onay e-postası gönderilecektir</li>
                  <li>• Ürünleriniz en geç 2 iş günü içinde kargoya verilecektir</li>
                  <li>• Kargo takip numarası e-posta ile tarafınıza iletilecektir</li>
                  <li>• Teslimat süresi ortalama 2-5 iş günüdür</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
            <Link
              href="/"
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white text-center rounded-lg font-semibold transition-colors"
            >
              Ana Sayfaya Dön
            </Link>
            
            <Link
              href="/urunler"
              className="px-6 py-3 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white text-center rounded-lg font-semibold transition-colors"
            >
              Alışverişe Devam Et
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}