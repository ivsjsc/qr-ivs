import React from 'react';

const Logo = () => {
  return (
    <div className="flex items-center gap-3">
      {/* QR Code with scanner frame */}
      <div className="relative">
        <div className="w-12 h-12 border-4 border-orange-500 rounded-sm flex items-center justify-center">
          <div className="w-10 h-10 bg-white p-1">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <rect x="0" y="0" width="100" height="100" fill="white" />
              <rect x="0" y="0" width="20" height="20" fill="#0a192f" />
              <rect x="80" y="0" width="20" height="20" fill="#0a192f" />
              <rect x="0" y="80" width="20" height="20" fill="#0a192f" />
              <rect x="40" y="40" width="20" height="20" fill="#0a192f" />
              <rect x="40" y="60" width="20" height="20" fill="#0a192f" />
              <rect x="60" y="40" width="20" height="20" fill="#0a192f" />
              <rect x="60" y="60" width="20" height="20" fill="#0a192f" />
              <rect x="20" y="20" width="10" height="10" fill="#0a192f" />
              <rect x="70" y="20" width="10" height="10" fill="#0a192f" />
              <rect x="20" y="70" width="10" height="10" fill="#0a192f" />
              <rect x="70" y="70" width="10" height="10" fill="#0a192f" />
              <rect x="30" y="30" width="10" height="10" fill="#0a192f" />
              <rect x="60" y="30" width="10" height="10" fill="#0a192f" />
              <rect x="30" y="60" width="10" height="10" fill="#0a192f" />
              <rect x="60" y="60" width="10" height="10" fill="#0a192f" />
              <rect x="40" y="50" width="10" height="10" fill="#0a192f" />
              <rect x="50" y="40" width="10" height="10" fill="#0a192f" />
              <rect x="50" y="50" width="10" height="10" fill="#0a192f" />
              <rect x="40" y="40" width="10" height="10" fill="#0a192f" />
              <rect x="50" y="60" width="10" height="10" fill="#0a192f" />
              <rect x="60" y="50" width="10" height="10" fill="#0a192f" />
            </svg>
          </div>
        </div>
        {/* Scanner lines */}
        <div className="absolute top-0 left-0 w-12 h-12 border-2 border-orange-500 rounded-sm"></div>
      </div>

      {/* Lightbulb with network pattern */}
      <div className="relative">
        <div className="w-16 h-16 text-blue-800 font-bold">
          <span className="text-4xl">N</span>
          <span className="text-5xl absolute -top-1 -right-2">S</span>
        </div>
        {/* Lightbulb base */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-8 bg-blue-800">
          <div className="w-full h-2 bg-blue-800"></div>
          <div className="w-full h-2 mt-1 bg-blue-800"></div>
          <div className="w-full h-2 mt-1 bg-blue-800"></div>
        </div>
        {/* Lightbulb glass */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-10 h-10 bg-gradient-to-r from-orange-500 to-yellow-400 rounded-full flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-8 h-8 text-orange-500">
            <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="50" cy="50" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="50" y1="30" x2="50" y2="70" stroke="currentColor" strokeWidth="2" />
            <line x1="30" y1="50" x2="70" y2="50" stroke="currentColor" strokeWidth="2" />
            <line x1="30" y1="30" x2="70" y2="70" stroke="currentColor" strokeWidth="2" />
            <line x1="30" y1="70" x2="70" y2="30" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
      </div>

      {/* Brand name */}
      <div className="flex flex-col">
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-bold text-blue-800">QR</span>
          <span className="text-xl font-bold text-green-600">Verified</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-blue-800 mt-1">
          <span>by IVS</span>
        </div>
      </div>
    </div>
  );
};

export default Logo;