// src/components/product/SortSelect.tsx
'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

type SortSelectProps = {
  currentSort: string;
};

export default function SortSelect({ currentSort }: SortSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    // Sıralama değerini güncelle
    if (value && value !== 'yeni') {
      params.set('siralama', value);
    } else {
      params.delete('siralama');
    }
    
    // Sayfa numarasını sıfırla
    params.delete('sayfa');
    
    // URL'i oluştur
    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;
    
    router.push(url);
  };
  
  return (
    <select
      value={currentSort}
      onChange={(e) => handleChange(e.target.value)}
      className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:text-white transition-all cursor-pointer"
    >
      <option value="yeni">Yeni Eklenenler</option>
      <option value="fiyat-artan">Fiyat (Düşükten Yükseğe)</option>
      <option value="fiyat-azalan">Fiyat (Yüksekten Düşüğe)</option>
      <option value="populer">Popüler Ürünler</option>
    </select>
  );
}