'use client';

import { useState, useEffect } from 'react';
import { useFavorites } from '@/hooks/useFavorites';

interface FavoriteButtonProps {
  productId: string;
  className?: string;
}

/**
 * Favori ekleme/çıkarma butonu
 * Kalp ikonu animasyonlu
 */
export default function FavoriteButton({ productId, className = '' }: FavoriteButtonProps) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const [isAnimating, setIsAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Hydration hatası önleme
  useEffect(() => {
    setMounted(true);
  }, []);

  const favorite = mounted ? isFavorite(productId) : false;

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault(); // Link'e tıklamayı engelle
    e.stopPropagation(); // Parent'a event yayılmasını engelle

    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 300);

    if (favorite) {
      removeFavorite(productId);
    } else {
      addFavorite(productId);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`group relative p-2.5 rounded-full bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-all duration-200 ${className}`}
      aria-label={favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
    >
      {/* Kalp ikonu */}
      <svg
        className={`w-5 h-5 transition-all duration-300 ${
          favorite
            ? 'fill-red-500 text-red-500 scale-110'
            : 'fill-none text-gray-400 group-hover:text-red-400 group-hover:scale-110'
        } ${isAnimating ? 'animate-ping-once' : ''}`}
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>

      {/* Hover tooltip */}
      <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        {favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      </span>

      {/* Animasyon parçacıkları (favoriye eklendiğinde) */}
      {isAnimating && favorite && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-red-500 rounded-full animate-particle"
              style={{
                transform: `rotate(${i * 45}deg) translateY(-20px)`,
                animationDelay: `${i * 0.05}s`,
              }}
            />
          ))}
        </div>
      )}
    </button>
  );
}