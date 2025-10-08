// src/app/odeme/page.tsx
import { Metadata } from 'next';
import Link from 'next/link';
import CheckoutForm from '@/components/checkout/CheckoutForm';

// SEO Metadata
export const metadata: Metadata = {
  title: 'Ödeme | Gümüş Mağaza',
  description: 'Siparişinizi tamamlayın ve güvenli ödeme yapın.',
  robots: 'noindex, nofollow', // Ödeme sayfası SEO'da görünmesin
};

// Ödeme Sayfası (Server Component)
export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Ana Sayfa
          </Link>
          <span>/</span>
          <Link href="/sepet" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Sepet
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-medium">Ödeme</span>
        </nav>
        
        {/* Başlık */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Ödeme Bilgileri
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Siparişinizi tamamlamak için aşağıdaki bilgileri doldurun
          </p>
        </div>
        
        {/* İlerleme Göstergesi */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {/* Adım 1: Sepet */}
            <div className="flex items-center">
              <div className="flex items-center justify-center w-10 h-10 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full font-semibold">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="ml-2 text-sm font-medium text-green-600 dark:text-green-400">Sepet</span>
            </div>
            
            <div className="w-12 h-0.5 bg-primary-200 dark:bg-primary-800"></div>
            
            {/* Adım 2: Ödeme */}
            <div className="flex items-center">
              <div className="flex items-center justify-center w-10 h-10 bg-primary-600 text-white rounded-full font-semibold">
                2
              </div>
              <span className="ml-2 text-sm font-medium text-primary-600 dark:text-primary-400">Ödeme</span>
            </div>
            
            <div className="w-12 h-0.5 bg-slate-200 dark:bg-slate-700"></div>
            
            {/* Adım 3: Onay */}
            <div className="flex items-center">
              <div className="flex items-center justify-center w-10 h-10 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full font-semibold">
                3
              </div>
              <span className="ml-2 text-sm font-medium text-slate-500 dark:text-slate-400">Onay</span>
            </div>
          </div>
        </div>
        
        {/* Ödeme Formu (Client Component) */}
        <CheckoutForm />
      </div>
    </div>
  );
}