'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/hooks/useCart';

/**
 * Sepet butonu - Navbar için
 * Ürün sayısı badge'i ile
 */
export default function CartButton() {
  const cart = useCart();
  const [mounted, setMounted] = useState(false);

  // Hydration hatası önleme
  useEffect(() => {
    setMounted(true);
  }, []);

  // Toplam ürün sayısı hesapla - Server render'da 0 dön
  const totalItems = mounted
    ? cart.items.reduce((total, item) => total + item.quantity, 0)
    : 0;

  return (
    <Link
      href="/sepet"
      className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
      aria-label="Sepetim"
    >
      <svg
        className="w-6 h-6 text-gray-700 dark:text-gray-300"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>

      {/* Badge - suppressHydrationWarning ile */}
      {totalItems > 0 && (
        <span 
          className="absolute -top-1 -right-1 bg-theme-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-scale-in"
          suppressHydrationWarning
        >
          {totalItems > 9 ? '9+' : totalItems}
        </span>
      )}
    </Link>
  );
}