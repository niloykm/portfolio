// V2 Dual-Theme Editorial Choreography tokens (MOTION_SPEC.md)
// Animate GPU-composited properties only (transform, clip-path, opacity).

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.28,
  base: 0.65,
  slow: 0.95,
} as const;

export const STAGGER = {
  lines: 0.06,
  rows: 0.045,
} as const;

export const VIEWPORT = {
  once: true,
  amount: 0.15,
} as const;

export const THEME = {
  crossfade: 0.42,
} as const;
