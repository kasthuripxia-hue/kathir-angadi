import React from 'react';

/**
 * Floating WhatsApp Contact Button
 * - Official WhatsApp green color (#25D366) and official icon
 * - Fixed at bottom-right corner of every page
 * - Positioned safely above mobile bottom navigation (bottom-20 on mobile, bottom-6 on desktop)
 * - Opens direct chat to +91 99651 41173
 * - Desktop hover tooltip: "Chat with us on WhatsApp"
 */
const WhatsAppButton = () => {
  const whatsappUrl = 'https://wa.me/919965141173';

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 group">
      {/* Tooltip on Hover (Desktop) */}
      <div 
        role="tooltip"
        className="hidden md:flex items-center absolute right-full mr-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
      >
        <div className="bg-gray-900/95 text-white text-xs font-medium px-3.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap flex items-center space-x-1.5 border border-gray-700/50">
          <span>Chat with us on WhatsApp</span>
        </div>
        <div className="w-0 h-0 border-y-4 border-y-transparent border-l-4 border-l-gray-900/95 ml-[-1px]"></div>
      </div>

      {/* Circular Floating Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp (+91 99651 41173)"
        className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-green-300/50 cursor-pointer"
      >
        {/* Official WhatsApp SVG Vector Icon */}
        <svg
          viewBox="0 0 32 32"
          className="w-7 h-7 sm:w-8 sm:h-8 fill-current drop-shadow-xs"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M16 2C8.28 2 2 8.28 2 16C2 18.77 2.8 21.36 4.19 23.54L2.35 29.65L8.68 27.87C10.82 29.15 13.33 29.9 16 29.9C23.72 29.9 30 23.62 30 15.9C30 8.18 23.72 2 16 2ZM23.09 21.38C22.79 22.23 21.6 22.92 20.67 23.12C20.03 23.26 19.2 23.36 16.37 22.19C12.76 20.69 10.42 17.02 10.24 16.78C10.07 16.54 8.76 14.81 8.76 13.02C8.76 11.23 9.67 10.36 10.04 9.98C10.34 9.68 10.83 9.54 11.27 9.54C11.41 9.54 11.55 9.55 11.66 9.55C12.01 9.57 12.18 9.59 12.41 10.14C12.7 10.83 13.41 12.56 13.5 12.74C13.59 12.92 13.68 13.16 13.56 13.4C13.45 13.65 13.36 13.73 13.18 13.94C13 14.15 12.83 14.31 12.65 14.53C12.48 14.72 12.29 14.93 12.5 15.29C12.71 15.65 13.43 16.83 14.5 17.78C15.87 19 17 19.38 17.39 19.54C17.69 19.66 18.04 19.63 18.26 19.39C18.54 19.09 18.88 18.59 19.23 18.1C19.48 17.75 19.8 17.7 20.13 17.82C20.46 17.94 22.2 18.8 22.56 18.98C22.92 19.16 23.16 19.25 23.25 19.4C23.34 19.55 23.34 20.24 23.09 21.38Z" />
        </svg>
      </a>
    </div>
  );
};

export default WhatsAppButton;

