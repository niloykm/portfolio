import React from "react";

/**
 * High-contrast inline SVG geometric monogram (`NK` + terminal prompt accent)
 * engineered for crisp legibility across both Light (#FAFAFA) and Dark (#09090B) surfaces.
 */
export default function BrandMark({ className = "w-7 h-7" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="6"
        className="fill-zinc-950 dark:fill-zinc-100 stroke-zinc-800 dark:stroke-zinc-300"
        strokeWidth="1.25"
      />
      {/* Stylized N */}
      <path
        d="M8.5 22V10H10.7L15.8 18.2V10H18V22H15.8L10.7 13.8V22H8.5Z"
        className="fill-zinc-50 dark:fill-zinc-950"
      />
      {/* Terminal prompt / K accent */}
      <path
        d="M20.2 10H22.4V15.2L25.2 10H27.5L24.1 15.9L27.7 22H25.3L22.4 16.8V22H20.2V10Z"
        className="fill-emerald-400 dark:fill-emerald-600"
      />
    </svg>
  );
}
