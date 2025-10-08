// src/components/cart/CartContent.tsx
'use client';

import { useCart } from '@/hooks/useCart';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

export default function CartContent() {
  const cart = useCart();
  const { items, updateQuantity, removeItem } = cart;
  const [removingId, setRemovingId] = useState<string | null>(null);
  
  // Computed values - doğrudan hesapla
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);
  
  // Kargo ücreti (500₺ üzeri ücretsiz)
  const SHIPPING_THRESHOLD = 500;
  const SHIPPING_COST = 50;
  const shippingCost = totalPrice >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const finalTotal = totalPrice + shippingCost;
  
  // Ürün silme
  const handleRemove = (id: string) => {
    setRemovingId(id);
    setTimeout(() => {
      removeItem(id);
      setRemovingId(null);
    }, 300); // Animasyon için delay
  };
  
  // Miktar güncelleme
  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemove(id);
    } else {
      updateQuantity(id, newQuantity);
    }
  };
  
  // Sepet boş
  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <svg className="w-16 h-16 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Sepetiniz Boş
        </h2>
        <p className="text-slate-600 dark:text-slate-400 mb-8">
          Henüz sepetinize ürün eklemediniz. Alışverişe başlamak için ürünlerimize göz atın.
        </p>
        <Link
          href="/urunler"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors font-semibold"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          Alışverişe Başla
        </Link>
      </div>
    );
  }
  
  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Sol: Sepetteki Ürünler */}
      <div className="lg:col-span-2 space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 transition-all duration-300 ${
              removingId === item.id ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}
          >
            <div className="flex gap-6">
              {/* Ürün Görseli */}
              <Link
                href={`/urunler/${item.id}`}
                className="relative w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 group"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </Link>
              
              {/* Ürün Bilgileri */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/urunler/${item.id}`}
                      className="text-lg font-semibold text-slate-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-2"
                    >
                      {item.name}
                    </Link>
                  </div>
                  
                  {/* Silme Butonu */}
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    aria-label="Sepetten Çıkar"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                
                {/* Fiyat ve Miktar */}
                <div className="flex items-end justify-between gap-4">
                  {/* Miktar Kontrolü */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                      </svg>
                    </button>
                    
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                      min={1}
                      max={99}
                      className="w-16 h-8 text-center text-sm font-semibold bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                    
                    <span className="ml-2 text-sm text-slate-600 dark:text-slate-400">
                      adet
                    </span>
                  </div>
                  
                  {/* Fiyat */}
                  <div className="text-right">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                      {item.price.toLocaleString('tr-TR')}₺ × {item.quantity}
                    </p>
                    <p className="text-xl font-bold text-primary-600 dark:text-primary-400">
                      {(item.price * item.quantity).toLocaleString('tr-TR')}₺
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Sağ: Sipariş Özeti */}
      <div className="lg:col-span-1">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 sticky top-24">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
            Sipariş Özeti
          </h2>
          
          <div className="space-y-4 mb-6">
            {/* Ara Toplam */}
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span>Ara Toplam ({totalItems} ürün)</span>
              <span className="font-semibold">{totalPrice.toLocaleString('tr-TR')}₺</span>
            </div>
            
            {/* Kargo */}
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span>Kargo</span>
              {shippingCost === 0 ? (
                <span className="font-semibold text-green-600 dark:text-green-400">ÜCRETSİZ</span>
              ) : (
                <span className="font-semibold">{shippingCost.toLocaleString('tr-TR')}₺</span>
              )}
            </div>
            
            {/* Ücretsiz Kargo Bilgisi */}
            {totalPrice < SHIPPING_THRESHOLD && (
              <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                <p className="text-sm text-amber-800 dark:text-amber-300">
                  <strong>{(SHIPPING_THRESHOLD - totalPrice).toLocaleString('tr-TR')}₺</strong> daha alışveriş yapın, <strong>ücretsiz kargo</strong> kazanın!
                </p>
              </div>
            )}
            
            {/* Toplam */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between text-lg font-bold text-slate-900 dark:text-white">
                <span>Toplam</span>
                <span className="text-2xl text-primary-600 dark:text-primary-400">
                  {finalTotal.toLocaleString('tr-TR')}₺
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                KDV Dahil
              </p>
            </div>
          </div>
          
          {/* Ödemeye Geç Butonu */}
          <Link
            href="/odeme"
            className="block w-full py-4 bg-primary-600 hover:bg-primary-700 text-white text-center rounded-xl font-semibold transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            Ödemeye Geç
          </Link>
          
          {/* Alışverişe Devam Et */}
          <Link
            href="/urunler"
            className="block w-full mt-3 py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 text-center rounded-xl font-medium transition-colors"
          >
            Alışverişe Devam Et
          </Link>
          
          {/* Güvenli Alışveriş */}
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Güvenli Ödeme
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              Hızlı Teslimat
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
              14 Gün İade
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}