"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export default function SpotlightCard({
  children,
  as = "div",
  className = "",
  spotlightColor = "rgba(16, 185, 129, 0.12)",
  borderSpotlightColor = "rgba(52, 211, 153, 0.35)",
  ...props
}) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);
  const coordsRef = useRef({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();
  const Tag = as;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    coordsRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (!cardRef.current) return;
      cardRef.current.style.setProperty("--mouse-x", `${coordsRef.current.x}px`);
      cardRef.current.style.setProperty("--mouse-y", `${coordsRef.current.y}px`);
    });
  };

  return (
    <Tag
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`relative overflow-hidden group/spotlight ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 hidden dark:block motion-reduce:hidden z-0"
        style={{
          background: `radial-gradient(380px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), ${spotlightColor}, transparent 68%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 hidden dark:block motion-reduce:hidden z-0"
        style={{
          padding: "1px",
          background: `radial-gradient(260px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), ${borderSpotlightColor}, transparent 65%)`,
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {children}
    </Tag>
  );
}
