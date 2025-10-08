'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Root-level error boundary
 * Layout hatalarını yakalar
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('Global error caught:', error);
  }, [error]);

  return (
    <html lang="tr">
      <body>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
          <div className="text-center max-w-2xl mx-auto">
            {/* Kritik hata ikonu */}
            <div className="mb-8 flex justify-center">
              <div className="w-32 h-32 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <svg
                  className="w-16 h-16 text-red-600 dark:text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>

            {/* Başlık */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Kritik Hata
            </h1>

            {/* Açıklama */}
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              Uygulama yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin.
            </p>

            {/* Hata detayı */}
            {process.env.NODE_ENV === 'development' && error.message && (
              <details className="mb-8 text-left bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4 max-w-md mx-auto">
                <summary className="cursor-pointer text-red-700 dark:text-red-400 font-medium mb-2">
                  Hata Detayı
                </summary>
                <pre className="text-xs text-red-600 dark:text-red-500 overflow-auto whitespace-pre-wrap break-words">
                  {error.message}
                </pre>
              </details>
            )}

            {/* Eylemler */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={reset}
                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all duration-200"
              >
                Tekrar Dene
              </button>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                className="px-8 py-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-xl border-2 border-gray-200 dark:border-gray-700 transition-all duration-200"
              >
                Ana Sayfaya Dön
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}