import React from "react";

interface LayarKataLogoProps {
  size?: number;
  className?: string;
}

// Logo LayarKata: kotak biru membulat berisi tiga baris teks teleprompter
// dan titik indikator hijau di sudut kanan atas. Geometri sama dengan public/favicon.svg.
export const LayarKataLogo: React.FC<LayarKataLogoProps> = ({
  size = 28,
  className,
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Logo LayarKata"
    >
      <defs>
        <linearGradient
          id="layarkata-logo-gradient"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#2563EB" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#layarkata-logo-gradient)" />
      <rect x="8" y="8" width="16" height="3" rx="1.5" fill="#FFFFFF" />
      <rect x="8" y="14.5" width="12" height="3" rx="1.5" fill="#FFFFFF" />
      <rect x="8" y="21" width="8" height="3" rx="1.5" fill="#FFFFFF" />
      <circle cx="25" cy="6" r="2.5" fill="#34D399" />
    </svg>
  );
};
