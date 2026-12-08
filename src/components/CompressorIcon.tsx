import React from 'react';

export function CompressorIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Cylindrical air tank */}
      <rect x="2" y="11" width="18" height="7" rx="3.5" />
      {/* Tank feet */}
      <path d="M6 18v2" />
      <path d="M16 18v2" />
      {/* Motor & screw pump block */}
      <rect x="5" y="6" width="6" height="5" rx="1" />
      <rect x="13" y="7" width="5" height="4" rx="1" />
      {/* Pressure gauge */}
      <circle cx="15.5" cy="4.5" r="1.5" />
      <path d="M15.5 6v1" />
      {/* Connecting pipe */}
      <path d="M11 8.5h2" />
    </svg>
  );
}
