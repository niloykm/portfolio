# MOTION_SPEC.md — V2 Dual-Theme Editorial Choreography (Niloy Kumar Mohonta)

**Stack:** `motion` (`motion/react`) + `lenis` smooth scroll.
**Theme Motion:** Theme toggle (`Sun` ↔ `Moon`) cross-fades token surfaces in `0.42s` via CSS custom property transition; no color hovers, no gradient washes, no flash on hydration.

## 1. Global Easing & Tokens (`lib/motion.ts`)
- `EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const`
- `DURATION = { fast: 0.28, base: 0.65, slow: 0.95 }`
- `STAGGER = { lines: 0.06, rows: 0.045 }`
- `VIEWPORT = { once: true, amount: 0.15 }`
- `THEME = { crossfade: 0.42 }`
- Wrap root in `<MotionConfig reducedMotion="user">`.
- `SmoothScrollProvider.tsx`: run `Lenis` (`lerp: 0.09`, `duration: 1.15`, `smoothWheel: true`) only when `prefers-reduced-motion: reduce` is false; pause on teardown drawer open and resume on close.

## 2. Strict Motion Bans
- BANNED: generic opacity-only fades, bouncy default springs, `y: -4px` card-lift hovers, layout-thrashing animations, theme-color pulses, color gradients. Animate GPU-composited properties only (`transform`, `clip-path`, `opacity`).

## 3. Signature Transitions
- `MaskedText.tsx`: line-by-line `overflow-hidden` wrapper, inner span `y: "110%" -> "0%"`, `EASE_EDITORIAL`, `0.06s` stagger.
- `ClipRevealImage.tsx`: outer `clipPath: "inset(100% 0% 0% 0%)" -> "inset(0% 0% 0% 0%)"`, inner image `scale: 1.12 -> 1.0`, `0.95s`, `EASE_EDITORIAL`, locked aspect ratio (`CLS = 0.00`).
- `ProjectIndex.tsx`: desktop (`>= 1024px`) sticky `16:10` preview swaps on row hover AND keyboard `Tab` focus via `<AnimatePresence mode="popLayout">` clip-path wipe (`inset(100% 0% 0% 0%)` -> `inset(0% 0% 0% 0%)`, `0.48s`); active row shifts to `--bg-subtle`, index to `--accent`, title nudges `x: 8px`. Mobile renders inline `16:10` frames.
- `HairlineRule.tsx`: 1px divider `scaleX: 0 -> 1` from left origin (`0.85s`).
- `TeardownDrawer.tsx`: right-anchored `max-w-[560px]` sheet `x: "100%" -> "0%"` (`0.52s`, `EASE_EDITORIAL`), solid scrim (`--scrim`, dark `rgba(0,0,0,0.72)`), focus trap, `Escape` close.
- `ThemeToggle.tsx`: `Sun` ↔ `Moon` icon rotate `0 -> 360deg` with scale accent on click (`0.42s`, `EASE_EDITORIAL`); token surfaces transition `background-color`, `color`, `border-color` in `0.42s` ease.
- `prefers-reduced-motion`: disable Lenis and bypass clip/translate travel for instant state swaps.
