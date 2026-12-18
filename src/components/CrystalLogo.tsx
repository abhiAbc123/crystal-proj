import React from "react";

export function CrystalLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Crystal Group Logo"
    >
      <rect width="40" height="40" rx="10" fill="#0F2942" />
      <path
        d="M20 7L32 18.5L29 21.5L20 13L11 21.5L8 18.5L20 7Z"
        fill="#38BDF8"
      />
      <path
        d="M20 15.5L29.5 24.5L26.5 27.5L20 21.5L13.5 27.5L10.5 24.5L20 15.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M20 24L25 29L20 33.5L15 29L20 24Z"
        fill="#7DD3FC"
      />
    </svg>
  );
}
