// src/app/sepet/page.tsx
import { Metadata } from 'next';
import Link from 'next/link';
import CartContent from '@/components/cart/CartContent';

// SEO Metadata
export const metadata: Metadata = {
  title: 'Sepetim | Gümüş Mağaza',
  description: 'Alışveriş sepetinizi görüntüleyin ve siparişinizi tamamlayın.',
  robots: 'noindex, nofollow', // Sepet sayfası SEO'da görünmesin
};

// Sepet Sayfası (Server Component)
export default function CartPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-medium">Sepetim</span>
        </nav>
        
        {/* Başlık */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Alışveriş Sepetim
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Sepetinizdeki ürünleri kontrol edin ve siparişinizi tamamlayın
          </p>
        </div>
        
        {/* Sepet İçeriği (Client Component) */}
        <CartContent />
      </div>
    </div>
  );
}