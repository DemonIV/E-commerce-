/**
 * Yeniden kullanılabilir loading spinner component
 * Butonlar, kartlar ve inline kullanım için
 */

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

export default function LoadingSpinner({ 
  size = 'md', 
  className = '',
  text
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className={`relative ${sizeClasses[size]}`}>
        {/* Dış halka */}
        <div className="absolute inset-0 border-2 border-gray-200 dark:border-gray-700 rounded-full"></div>
        
        {/* Dönen halka */}
        <div className="absolute inset-0 border-2 border-transparent border-t-theme-600 rounded-full animate-spin"></div>
      </div>

      {text && (
        <p className="text-sm text-gray-600 dark:text-gray-400 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}

/**
 * Buton içinde kullanım için özel spinner
 */
export function ButtonSpinner({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-5 h-5 ${className}`}>
      <div className="absolute inset-0 border-2 border-white/30 rounded-full"></div>
      <div className="absolute inset-0 border-2 border-transparent border-t-white rounded-full animate-spin"></div>
    </div>
  );
}

/**
 * Inline kullanım için mini spinner
 */
export function InlineSpinner({ className = '' }: { className?: string }) {
  return (
    <div className={`inline-block relative w-4 h-4 ${className}`}>
      <div className="absolute inset-0 border-2 border-gray-300 dark:border-gray-600 rounded-full"></div>
      <div className="absolute inset-0 border-2 border-transparent border-t-theme-600 rounded-full animate-spin"></div>
    </div>
  );
}