// src/app/hesabim/favorilerim/page.tsx
import { Metadata } from 'next';
import FavoritesContent from '@/components/account/FavoritesContent';

export const metadata: Metadata = {
  title: 'Favorilerim | Gümüş Mağaza',
  description: 'Beğendiğiniz ürünleri görüntüleyin.',
  robots: 'noindex, nofollow',
};

export default function FavoritesPage() {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Favorilerim
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Beğendiğiniz ürünleri buradan görüntüleyebilir ve sepete ekleyebilirsiniz
        </p>
      </div>
      
      <FavoritesContent />
    </div>
  );
}