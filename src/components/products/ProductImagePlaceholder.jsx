import React from 'react';

/**
 * Neutral Product Image Component
 * Complies with requirement: Do not invent product images.
 * Uses a neutral placeholder until official product photos are provided.
 */
const ProductImagePlaceholder = ({ src, alt, className = '' }) => {
  const [hasError, setHasError] = React.useState(false);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center bg-stone-100/90 text-stone-400 p-4 select-none ${className}`}
      aria-label="Product photo placeholder"
    >
      <div className="w-14 h-14 rounded-full bg-stone-200/80 flex items-center justify-center mb-2 text-stone-400">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-7 h-7"
        >
          {/* Subtle stylized seed / leaf icon */}
          <path d="M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12A10 10 0 0 1 12 2z" opacity="0.2" />
          <path d="M12 6c-3 3-4 6-4 8a4 4 0 0 0 8 0c0-2-1-5-4-8z" />
          <path d="M12 9v6" />
        </svg>
      </div>
      <span className="text-[11px] font-medium tracking-wide uppercase text-stone-500">
        Photo Coming Soon
      </span>
      <span className="text-[10px] text-stone-400 mt-0.5">
        Actual photo to be added
      </span>
    </div>
  );
};

export default ProductImagePlaceholder;
