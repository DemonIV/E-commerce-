'use client';

import { useState } from 'react';
import { useCart } from '@/hooks/useCart';
import { getProductImageUrl } from '@/lib/images';

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
  };
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showQuantity?: boolean;
}

/**
 * Sepete ekle butonu - Basitleştirilmiş ve çalışır versiyon
 */
export default function AddToCartButton({
  product,
  disabled = false,
  size = 'md',
  showQuantity = false,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const isOutOfStock = product.stock === 0;
  const isDisabled = disabled || isOutOfStock || isAdding;

  const handleAddToCart = () => {
    if (isDisabled) return;

    console.log('🛒 Sepete ekleniyor:', product.name);
    
    setIsAdding(true);

    // Sepete ekle
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: getProductImageUrl(product.slug),
      slug: product.slug,
    });

    console.log('✅ Sepete eklendi!');

    // Başarı animasyonu
    setTimeout(() => {
      setIsAdding(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }, 300);
  };

  // Buton sınıfları
  const baseClasses = 'w-full font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2';
  
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3.5 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const stateClasses = isOutOfStock
    ? 'bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed'
    : showSuccess
    ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg'
    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]';

  return (
    <div className="space-y-3 w-full">
      {/* Miktar seçici */}
      {showQuantity && !isOutOfStock && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Adet:
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="w-8 h-8 rounded-lg border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>

            <span className="w-12 text-center font-semibold text-gray-900 dark:text-white">
              {quantity}
            </span>

            <button
              onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              disabled={quantity >= product.stock}
              className="w-8 h-8 rounded-lg border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Ana buton */}
      <button
        onClick={handleAddToCart}
        disabled={isDisabled}
        className={`${baseClasses} ${sizeClasses[size]} ${stateClasses}`}
        style={{ minHeight: '48px' }}
      >
        {isAdding ? (
          <>
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Ekleniyor...</span>
          </>
        ) : showSuccess ? (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Sepete Eklendi!</span>
          </>
        ) : isOutOfStock ? (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
            <span>Stokta Yok</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Sepete Ekle</span>
          </>
        )}
      </button>

      {/* Stok uyarısı */}
      {!showQuantity && product.stock <= 5 && product.stock > 0 && (
        <p className="text-xs text-center text-orange-600 dark:text-orange-400 font-medium">
          ⚠️ Son {product.stock} adet kaldı!
        </p>
      )}
    </div>
  );
}