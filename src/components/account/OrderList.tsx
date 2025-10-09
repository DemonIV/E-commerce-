'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product: {
    name: string;
    slug: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

const statusConfig = {
  pending: {
    label: 'Beklemede',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
    icon: '⏳',
  },
  processing: {
    label: 'Hazırlanıyor',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
    icon: '📦',
  },
  shipped: {
    label: 'Kargoda',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
    icon: '🚚',
  },
  delivered: {
    label: 'Teslim Edildi',
    color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
    icon: '✅',
  },
  cancelled: {
    label: 'İptal Edildi',
    color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
    icon: '❌',
  },
};

export default function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/orders');
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Siparişler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" text="Siparişler yükleniyor..." />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
          <svg
            className="w-16 h-16 text-gray-400 dark:text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Henüz Siparişiniz Yok
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Alışverişe başlayın ve siparişlerinizi buradan takip edin.
        </p>
        <Link
          href="/urunler"
          className="inline-flex items-center gap-2 px-8 py-4 bg-theme-600 hover:bg-theme-700 text-white font-semibold rounded-xl transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
          Ürünleri İncele
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Başlık */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Siparişlerim
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {orders.length} siparişiniz var
        </p>
      </div>

      {/* Sipariş listesi */}
      <div className="space-y-6">
        {orders.map((order) => {
          const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
          const orderDate = new Date(order.createdAt).toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });

          return (
            <div
              key={order.id}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-shadow"
            >
              {/* Sipariş başlığı */}
              <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Sipariş #{order.orderNumber}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                        {status.icon} {status.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {orderDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Toplam
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {Number(order.total).toLocaleString('tr-TR')}₺
                    </p>
                  </div>
                </div>
              </div>

              {/* Sipariş ürünleri */}
              <div className="p-6">
                <div className="space-y-4 mb-6">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4">
                      <div className="flex-1">
                        <Link
                          href={`/urunler/${item.product.slug}`}
                          className="text-sm font-medium text-gray-900 dark:text-white hover:text-theme-600 dark:hover:text-theme-400 transition-colors"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          Adet: {item.quantity} × {Number(item.price).toLocaleString('tr-TR')}₺
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {(item.quantity * Number(item.price)).toLocaleString('tr-TR')}₺
                      </p>
                    </div>
                  ))}
                </div>

                {/* Detay butonu */}
                <Link
                  href={`/siparis/${order.orderNumber}`}
                  className="block w-full px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-semibold rounded-xl text-center transition-colors"
                >
                  Sipariş Detayı
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}