"use client";

import { useEffect, useState } from "react";

// Precision Choreography tokens (MOTION_SPEC.md)
// GPU-only properties: transform, opacity, clip-path.

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_EDITORIAL = EASE_OUT;
export const EASE_MOVE = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const SPRING_TACTILE = {
  type: "spring" as const,
  stiffness: 520,
  damping: 32,
  mass: 0.6,
};

export const SPRING_LOGO = {
  type: "spring" as const,
  stiffness: 460,
  damping: 28,
  mass: 0.5,
};

export const SPRING_PILL = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.7,
};

export const DURATION = {
  fast: 0.24,
  base: 0.52,
  slow: 0.78,
  drawer: 0.44,
} as const;

export const STAGGER = {
  hero: 0.045,
  lines: 0.055,
  rows: 0.04,
} as const;

export const VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const THEME = {
  crossfade: 0.38,
} as const;

/**
 * Returns true on mobile viewports (<768px) after hydration so motion
 * primitives can reduce translate distances by ~40% on small screens.
 */
export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}
