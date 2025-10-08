/**
 * Görsel yüklenene kadar gösterilecek placeholder component
 * SVG tabanlı, hafif ve özelleştirilebilir
 */

interface ImagePlaceholderProps {
  width?: number;
  height?: number;
  text?: string;
  className?: string;
}

export default function ImagePlaceholder({
  width = 400,
  height = 400,
  text = 'Görsel',
  className = '',
}: ImagePlaceholderProps) {
  return (
    <div 
      className={`bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${className}`}
      style={{ width, height }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="text-gray-300 dark:text-gray-700"
      >
        {/* Arka plan */}
        <rect width={width} height={height} fill="currentColor" opacity="0.1" />
        
        {/* Görsel ikonu */}
        <g transform={`translate(${width / 2 - 40}, ${height / 2 - 40})`}>
          <path
            d="M80 20H0V60H80V20ZM72 52H8V28H72V52Z"
            fill="currentColor"
            opacity="0.3"
          />
          <circle cx="24" cy="36" r="6" fill="currentColor" opacity="0.3" />
          <path
            d="M8 48L24 36L36 44L56 28L72 40V52H8V48Z"
            fill="currentColor"
            opacity="0.3"
          />
        </g>
        
        {/* Metin */}
        <text
          x="50%"
          y="65%"
          textAnchor="middle"
          className="text-sm font-medium fill-current opacity-30"
        >
          {text}
        </text>
      </svg>
    </div>
  );
}