'use client';

interface SimpleCartButtonProps {
  productName: string;
  productId: string;
}

/**
 * Basit test butonu - Görünürlük testi için
 * Eğer bu buton görünüyorsa, AddToCartButton'da sorun var demektir
 */
export default function SimpleCartButton({ productName, productId }: SimpleCartButtonProps) {
  const handleClick = () => {
    console.log('🔴 TEST BUTON TIKLANDI:', productName, productId);
    alert(`Sepete eklendi: ${productName}`);
  };

  return (
    <button
      onClick={handleClick}
      className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg text-base"
      style={{ 
        minHeight: '48px',
        position: 'relative',
        zIndex: 1,
      }}
    >
      🛒 TEST: SEPETE EKLE
    </button>
  );
}