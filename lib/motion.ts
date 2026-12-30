"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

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
  micro: 0.15,  // arrow nudges, icon rotations, micro color/border timing
  fast: 0.24,   // theme icon crossfade, copy morph, quick exits, plus-to-close rotate, command palette
  panel: 0.34,  // accordions, archive disclosure, nav curtain, drawer sections, preview swaps, nav indicator
  drawer: 0.44, // teardown drawer sheet, featured plate & milestone reveals, hero entrances
  base: 0.52,   // primary display MaskedText reveals, hero showcase entrance, plate screenshot zoom
  slow: 0.78,   // ClipRevealImage & HairlineRule architectural sweeps
} as const;

export const TAP_SCALE = {
  default: 0.97,
  icon: 0.94,
} as const;

export const PRESS_VARIANTS = {
  rest: { scale: 1 },
  hover: { scale: 1 },
  tap: { scale: TAP_SCALE.default },
} as const;

export const ICON_PRESS_VARIANTS = {
  rest: { scale: 1 },
  hover: { scale: 1 },
  tap: { scale: TAP_SCALE.icon },
} as const;

const MICRO_TRANSITION = { duration: DURATION.micro, ease: EASE_OUT } as const;

export const ARROW_NUDGE_X = {
  rest: { x: 0, transition: MICRO_TRANSITION },
  hover: { x: 3, transition: MICRO_TRANSITION },
} as const;

export const ARROW_NUDGE_X_SM = {
  rest: { x: 0, transition: MICRO_TRANSITION },
  hover: { x: 2, transition: MICRO_TRANSITION },
} as const;

export const ARROW_NUDGE_Y_DOWN = {
  rest: { y: 0, transition: MICRO_TRANSITION },
  hover: { y: 2, transition: MICRO_TRANSITION },
} as const;

export const ARROW_NUDGE_Y_UP = {
  rest: { y: 0, transition: MICRO_TRANSITION },
  hover: { y: -2, transition: MICRO_TRANSITION },
} as const;

export const ICON_ROTATE_90 = {
  rest: { rotate: 0, transition: MICRO_TRANSITION },
  hover: { rotate: 90, transition: MICRO_TRANSITION },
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

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/**
 * Hydration-safe reduced-motion hook backed by useSyncExternalStore.
 * Returns false during SSR to match server HTML, then synchronously reads
 * prefers-reduced-motion before paint on hydration commit (no effect flash).
 */
export function useReducedMotionSafe(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

const CAN_HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeCanHover(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }
  const mq = window.matchMedia(CAN_HOVER_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getCanHoverSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(CAN_HOVER_QUERY).matches;
}

function getCanHoverServerSnapshot(): boolean {
  return false;
}

/**
 * Hydration-safe hover-capability hook backed by useSyncExternalStore.
 * Prevents sticky hover states on touch devices by returning true only when
 * the primary input supports true hover with a fine pointer.
 */
export function useCanHover(): boolean {
  return useSyncExternalStore(
    subscribeCanHover,
    getCanHoverSnapshot,
    getCanHoverServerSnapshot
  );
}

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
