// src/app/hesabim/layout.tsx
import Link from 'next/link';
import { Metadata } from 'next';
import AccountSidebar from '@/components/account/AccountSidebar';

export const metadata: Metadata = {
  title: 'Hesabım | Gümüş Mağaza',
  description: 'Hesap bilgilerinizi, siparişlerinizi ve favorilerinizi yönetin.',
  robots: 'noindex, nofollow',
};

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-medium">Hesabım</span>
        </nav>
        
        {/* Başlık */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Hesabım
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Sipariş geçmişinizi ve favorilerinizi buradan yönetebilirsiniz
          </p>
        </div>
        
        {/* Layout: Sidebar + Content */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar (Client Component) */}
          <AccountSidebar />
          
          {/* Main Content */}
          <div className="lg:col-span-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}