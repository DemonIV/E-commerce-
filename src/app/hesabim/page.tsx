// src/app/hesabim/page.tsx
import Link from 'next/link';
import AccountStats from '@/components/account/AccountStats';

export default function AccountDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Hoş Geldin Kartı */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-700 dark:from-primary-600 dark:to-primary-900 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-2">
          Hoş Geldiniz! 👋
        </h2>
        <p className="text-primary-100">
          Hesabınızı buradan yönetebilir, siparişlerinizi takip edebilir ve favorilerinizi görüntüleyebilirsiniz.
        </p>
      </div>
      
      {/* İstatistikler (Client Component) */}
      <AccountStats />
      
      {/* Hızlı Erişim */}
      <div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
          Hızlı Erişim
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <Link
            href="/hesabim/siparislerim"
            className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
                  Siparişlerim
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Tüm siparişlerinizi görüntüleyin
                </p>
              </div>
            </div>
          </Link>
          
          <Link
            href="/hesabim/favorilerim"
            className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
                  Favorilerim
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Beğendiğiniz ürünleri görün
                </p>
              </div>
            </div>
          </Link>
          
          <Link
            href="/hesabim/adreslerim"
            className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
                  Adreslerim
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Teslimat adreslerinizi yönetin
                </p>
              </div>
            </div>
          </Link>
          
          <Link
            href="/hesabim/profil"
            className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
                  Profil Bilgilerim
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Kişisel bilgilerinizi güncelleyin
                </p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}