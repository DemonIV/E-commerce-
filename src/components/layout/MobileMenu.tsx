// src/components/layout/MobileMenu.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';

type Category = {
  id: string;
  name: string;
  slug: string;
  order: number;
};

type MobileMenuProps = {
  categories: Category[];
};

export default function MobileMenu({ categories }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };
  
  const closeMenu = () => {
    setIsOpen(false);
  };
  
  return (
    <>
      {/* Hamburger Butonu (Sadece mobilde görünür) */}
      <button
        onClick={toggleMenu}
        className="lg:hidden p-2 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
        aria-label="Menü"
      >
        {isOpen ? (
          // X ikonu (Kapalı)
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          // Hamburger ikonu (Açık)
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>
      
      {/* Overlay (Arka plan karartma) */}
      {isOpen && (
        <div
          onClick={closeMenu}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          aria-hidden="true"
        />
      )}
      
      {/* Mobil Menü Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Menü
            </h2>
            <button
              onClick={closeMenu}
              className="p-2 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
              aria-label="Kapat"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Menü İçeriği */}
          <div className="flex-1 overflow-y-auto p-4">
            <nav className="space-y-2">
              {/* Ana Sayfa */}
              <Link
                href="/"
                onClick={closeMenu}
                className="block px-4 py-3 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all font-medium"
              >
                🏠 Ana Sayfa
              </Link>
              
              {/* Tüm Ürünler */}
              <Link
                href="/urunler"
                onClick={closeMenu}
                className="block px-4 py-3 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all font-medium"
              >
                📦 Tüm Ürünler
              </Link>
              
              {/* Kategoriler Başlığı */}
              <div className="pt-4 pb-2">
                <h3 className="px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Kategoriler
                </h3>
              </div>
              
              {/* Kategoriler */}
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/kategori/${category.slug}`}
                  onClick={closeMenu}
                  className="block px-4 py-3 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
                >
                  {category.name}
                </Link>
              ))}
              
              {/* Diğer Linkler */}
              <div className="pt-4 pb-2">
                <h3 className="px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Diğer
                </h3>
              </div>
              
              <Link
                href="/sepet"
                onClick={closeMenu}
                className="block px-4 py-3 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
              >
                🛒 Sepetim
              </Link>
              
              <Link
                href="/hakkimizda"
                onClick={closeMenu}
                className="block px-4 py-3 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
              >
                ℹ️ Hakkımızda
              </Link>
              
              <Link
                href="/iletisim"
                onClick={closeMenu}
                className="block px-4 py-3 text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
              >
                📞 İletişim
              </Link>
            </nav>
          </div>
          
          {/* Footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <p className="text-sm text-center text-slate-600 dark:text-slate-400">
              © 2025 Gümüş Mağaza<br />
              <span className="text-xs">Tüm hakları saklıdır.</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}