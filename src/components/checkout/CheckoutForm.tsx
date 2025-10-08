// src/components/checkout/CheckoutForm.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/useCart';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema, type CheckoutFormData, CITIES } from '@/lib/validations/checkout';
import Link from 'next/link';
import Image from 'next/image';

export default function CheckoutForm() {
  const router = useRouter();
  const cart = useCart();
  const { items, clearCart } = cart;
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Computed values - doğrudan hesapla
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);
  
  // Kargo hesaplama
  const SHIPPING_THRESHOLD = 500;
  const SHIPPING_COST = 50;
  const shippingCost = totalPrice >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const finalTotal = totalPrice + shippingCost;
  
  // React Hook Form + Zod
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      address: '',
      city: '',
      district: '',
      zipCode: '',
      notes: '',
    },
  });
  
  // Sepet boşsa yönlendir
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
          Ödeme yapmak için önce sepetinize ürün eklemelisiniz.
        </p>
        <Link
          href="/urunler"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors font-semibold"
        >
          Alışverişe Başla
        </Link>
      </div>
    );
  }
  
  // Form submit
  const onSubmit = async (data: CheckoutFormData) => {
    setIsSubmitting(true);
    
    try {
      // API'ye sipariş gönder
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          items,
          subtotal: totalPrice,
          shippingCost,
          total: finalTotal,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Sipariş oluşturulamadı');
      }
      
      const order = await response.json();
      
      // Sepeti temizle
      clearCart();
      
      // Sipariş onay sayfasına yönlendir
      router.push(`/siparis/${order.orderNumber}`);
    } catch (error) {
      console.error('Sipariş hatası:', error);
      alert('Sipariş oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Sol: Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Müşteri Bilgileri */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              İletişim Bilgileri
            </h2>
            
            <div className="space-y-4">
              {/* Ad Soyad */}
              <div>
                <label htmlFor="customerName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Ad Soyad <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('customerName')}
                  type="text"
                  id="customerName"
                  placeholder="Ahmet Yılmaz"
                  className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                    errors.customerName ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
                />
                {errors.customerName && (
                  <p className="mt-1 text-sm text-red-500">{errors.customerName.message}</p>
                )}
              </div>
              
              {/* E-posta */}
              <div>
                <label htmlFor="customerEmail" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  E-posta Adresi <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('customerEmail')}
                  type="email"
                  id="customerEmail"
                  placeholder="ornek@email.com"
                  className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                    errors.customerEmail ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
                />
                {errors.customerEmail && (
                  <p className="mt-1 text-sm text-red-500">{errors.customerEmail.message}</p>
                )}
              </div>
              
              {/* Telefon */}
              <div>
                <label htmlFor="customerPhone" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Telefon Numarası <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('customerPhone')}
                  type="tel"
                  id="customerPhone"
                  placeholder="5XXXXXXXXX (10 haneli)"
                  maxLength={10}
                  className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                    errors.customerPhone ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-sm text-red-500">{errors.customerPhone.message}</p>
                )}
              </div>
            </div>
          </div>
          
          {/* Teslimat Adresi */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Teslimat Adresi
            </h2>
            
            <div className="space-y-4">
              {/* Adres */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Adres <span className="text-red-500">*</span>
                </label>
                <textarea
                  {...register('address')}
                  id="address"
                  rows={3}
                  placeholder="Mahalle, sokak, apartman, daire no..."
                  className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                    errors.address ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none`}
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-500">{errors.address.message}</p>
                )}
              </div>
              
              {/* Şehir ve İlçe */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Şehir <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register('city')}
                    id="city"
                    className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                      errors.city ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                    } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
                  >
                    <option value="">Şehir Seçiniz</option>
                    {CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  {errors.city && (
                    <p className="mt-1 text-sm text-red-500">{errors.city.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="district" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    İlçe <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register('district')}
                    type="text"
                    id="district"
                    placeholder="İlçe"
                    className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                      errors.district ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                    } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
                  />
                  {errors.district && (
                    <p className="mt-1 text-sm text-red-500">{errors.district.message}</p>
                  )}
                </div>
              </div>
              
              {/* Posta Kodu */}
              <div>
                <label htmlFor="zipCode" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Posta Kodu (Opsiyonel)
                </label>
                <input
                  {...register('zipCode')}
                  type="text"
                  id="zipCode"
                  placeholder="34000"
                  maxLength={5}
                  className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                    errors.zipCode ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
                />
                {errors.zipCode && (
                  <p className="mt-1 text-sm text-red-500">{errors.zipCode.message}</p>
                )}
              </div>
              
              {/* Sipariş Notu */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Sipariş Notu (Opsiyonel)
                </label>
                <textarea
                  {...register('notes')}
                  id="notes"
                  rows={2}
                  placeholder="Varsa özel notlarınızı yazabilirsiniz..."
                  className={`w-full px-4 py-3 bg-white dark:bg-slate-900 border ${
                    errors.notes ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                  } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none`}
                />
                {errors.notes && (
                  <p className="mt-1 text-sm text-red-500">{errors.notes.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Sağ: Sipariş Özeti */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 sticky top-24">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
              Sipariş Özeti
            </h2>
            
            {/* Ürünler */}
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.quantity} × {item.price.toLocaleString('tr-TR')}₺
                    </p>
                    <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                      {(item.price * item.quantity).toLocaleString('tr-TR')}₺
                    </p>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Fiyat Detayları */}
            <div className="space-y-3 mb-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span>Ara Toplam ({totalItems} ürün)</span>
                <span className="font-semibold">{totalPrice.toLocaleString('tr-TR')}₺</span>
              </div>
              
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span>Kargo</span>
                {shippingCost === 0 ? (
                  <span className="font-semibold text-green-600 dark:text-green-400">ÜCRETSİZ</span>
                ) : (
                  <span className="font-semibold">{shippingCost.toLocaleString('tr-TR')}₺</span>
                )}
              </div>
              
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between text-lg font-bold text-slate-900 dark:text-white">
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
            
            {/* Submit Butonu */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-400 text-white rounded-xl font-semibold transition-all transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:cursor-not-allowed shadow-lg"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sipariş Oluşturuluyor...
                </span>
              ) : (
                'Siparişi Tamamla'
              )}
            </button>
            
            {/* Güvenlik Mesajı */}
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-green-800 dark:text-green-300 mb-1">
                    Güvenli Ödeme
                  </p>
                  <p className="text-xs text-green-700 dark:text-green-400">
                    Ödeme bilgileriniz SSL sertifikası ile korunmaktadır.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}