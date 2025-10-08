'use client';

import { useState, useEffect } from 'react';
import { FiCheck } from 'react-icons/fi';

// Tema tipi
export type ThemeColor = 'indigo' | 'emerald' | 'rose' | 'amber';

// Tema renkleri tanımı
interface Theme {
  id: ThemeColor;
  name: string;
  colors: {
    primary: string;
    ring: string;
  };
}

const themes: Theme[] = [
  {
    id: 'indigo',
    name: 'İndigo',
    colors: {
      primary: 'bg-indigo-600',
      ring: 'ring-indigo-600',
    },
  },
  {
    id: 'emerald',
    name: 'Yeşil',
    colors: {
      primary: 'bg-emerald-600',
      ring: 'ring-emerald-600',
    },
  },
  {
    id: 'rose',
    name: 'Pembe',
    colors: {
      primary: 'bg-rose-600',
      ring: 'ring-rose-600',
    },
  },
  {
    id: 'amber',
    name: 'Altın',
    colors: {
      primary: 'bg-amber-600',
      ring: 'ring-amber-600',
    },
  },
];

// LocalStorage key
const THEME_STORAGE_KEY = 'gumus-theme';

export default function ThemeSelector() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>('indigo');
  const [isClient, setIsClient] = useState(false);

  // Client-side mount kontrolü (hydration hatası önleme)
  useEffect(() => {
    setIsClient(true);
    
    // LocalStorage'dan tema yükle
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeColor | null;
    if (savedTheme && themes.some((t) => t.id === savedTheme)) {
      setCurrentTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, []);

  /**
   * Temayı uygula - HTML root elementine data attribute ekle
   */
  const applyTheme = (theme: ThemeColor) => {
    document.documentElement.setAttribute('data-theme', theme);
  };

  /**
   * Tema değiştirme handler
   */
  const handleThemeChange = (themeId: ThemeColor) => {
    setCurrentTheme(themeId);
    applyTheme(themeId);
    
    // LocalStorage'a kaydet
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch (error) {
      console.error('Tema kaydedilemedi:', error);
    }
  };

  // Client-side render olmadan önce boş render et (hydration hatası önleme)
  if (!isClient) {
    return null;
  }

  return (
    <div className="inline-flex items-center gap-3 p-2 bg-white rounded-lg shadow-sm border border-gray-200">
      <span className="text-sm font-medium text-gray-700 px-2">Tema:</span>
      <div className="flex items-center gap-2">
        {themes.map((theme) => {
          const isActive = currentTheme === theme.id;
          
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => handleThemeChange(theme.id)}
              className={`relative w-8 h-8 rounded-full transition-all ${
                theme.colors.primary
              } ${
                isActive
                  ? `ring-2 ${theme.colors.ring} ring-offset-2 scale-110`
                  : 'hover:scale-105 opacity-70 hover:opacity-100'
              }`}
              aria-label={`${theme.name} teması seç`}
              aria-pressed={isActive}
              title={theme.name}
            >
              {/* Seçili işareti */}
              {isActive && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <FiCheck className="w-5 h-5 text-white drop-shadow" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Hook: Aktif temayı al
 * Client component'lerde tema rengini almak için
 */
export function useTheme(): ThemeColor {
  const [theme, setTheme] = useState<ThemeColor>('indigo');

  useEffect(() => {
    // LocalStorage'dan tema oku
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeColor | null;
    if (savedTheme && themes.some((t) => t.id === savedTheme)) {
      setTheme(savedTheme);
    }

    // Tema değişikliklerini dinle (custom event ile)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && e.newValue) {
        setTheme(e.newValue as ThemeColor);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return theme;
}