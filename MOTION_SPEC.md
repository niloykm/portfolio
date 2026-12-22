# MOTION_SPEC.md — Precision Choreography Specification (`niloykm.vercel.app`)

**Stack:** `motion` (`motion/react` v15) + 100% native browser scrolling (Lenis removed to eliminate wheel lag and anchor overshoot).
**Accessibility Root:** `<MotionConfig reducedMotion="user">` wraps the entire application inside `components/MotionProvider.tsx`.

## 1. Timing Curves & Physics (`lib/motion.ts`)

| Token | Value | Purpose |
| --- | --- | --- |
| `EASE_OUT` | `[0.23, 1, 0.32, 1]` | Entrances, masked reveals, accordions, screenshot swaps (Emil Kowalski precision ease-out) |
| `EASE_MOVE` | `[0.77, 0, 0.175, 1]` | Stateful morphs, directional layout shifts |
| `EASE_DRAWER` | `[0.32, 0.72, 0, 1]` | Teardown drawer / bottom-sheet spring slide |
| `SPRING_TACTILE` | `{ type: "spring", stiffness: 520, damping: 32, mass: 0.6 }` | Tactile press feedback (`active:scale-[0.97]`) |
| `SPRING_LOGO` | `{ type: "spring", stiffness: 460, damping: 28, mass: 0.5 }` | Project SVG logo badge lift on hover/active |
| `SPRING_PILL` | `{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }` | Shared-element `layoutId` active filter & showcase indicators |
| `STAGGER.hero` | `0.045s` (`45ms`) | Hero CTA & badge entrance cascade |

**Strict GPU-Only Rule:** Animate only `transform`, `opacity`, and `clip-path` (plus accordion `height` inside `AnimatePresence`). Never use `transition: all`, never start interactive surfaces from `scale(0)`, and never trap scrolled elements at `opacity: 0`.

## 2. The 5 Mandatory Choreography Layers

### Layer 1 — Hero Choreography (`Hero.tsx`, `HeroShowcaseStack.tsx`, `InteractiveGridCanvas.tsx`)
- **Display Headline:** Line-by-line masked `clip-path: inset(0% 0% 100% 0%) -> inset(0% 0% 0% 0%)` + `y` rise reveal (`MaskedText immediate`) on `NILOY KUMAR MOHONTA`.
- **Lead, CTAs & Proof Bar:** Staggered `45ms` entrance steps using `EASE_OUT` with immediate mount settlement.
- **Ambient Field:** Pointer-reactive dot grid + subtle Bengal Nil radial glow on fine pointers (`InteractiveGridCanvas.tsx`); calm low-amplitude ambient wave on mobile/touch; completely static under `prefers-reduced-motion: reduce`.

### Layer 2 — Project Showcase, Logos & Teardown Drawer (`ProjectIndex.tsx`, `ProjectLogo.tsx`, `TeardownDrawer.tsx`)
- **Screenshot Crossfade:** Switching hero showcase slides or archive preview plates triggers `AnimatePresence mode="popLayout"` `clip-path: inset(0% 0% 100% 0%) -> inset(0% 0% 0% 0%)` + `scale(0.96 -> 1)` transition (`EASE_OUT`).
- **Project Logo Micro-Interactions:** Every project's bespoke SVG logo container lifts gently (`y: -1.5, scale: 1.04` via `SPRING_LOGO`) with top-edge specular border illumination on hover/focus.
- **Category Filter Pills:** Shared-element `layoutId="work-filter-pill"` active indicator sliding smoothly across the canonical mutually exclusive `filterCategories` (`All`, `EdTech & Health`, `Systems & DevOps`, `Enterprise & Operations`, `Consumer & Utilities`).
- **Command Palette (`CommandPalette.tsx`):** `Cmd+K` / `Ctrl+K` quick-search modal animating scale (`0.97 -> 1`) + `y` (`-8 -> 0`) + opacity (`0.22s`, `EASE_OUT`) with scoped body scroll-lock and focus return.
- **Case-Study Teardown Drawer:** Right-anchored side sheet (desktop) / bottom sheet (mobile `<640px`) sliding along `EASE_DRAWER` (`0.44s`), paired with solid matte scrim fade, Escape close, focus trap, and guaranteed unmount body-scroll unlock.

### Layer 3 — Scroll-Drawn Rails & Career Timeline Spine (`SectionRail.tsx`, `CareerLedger.tsx`)
- **Section Rail Progress:** Continuous `useScroll` + `useSpring` vertical spine inside the sticky left architectural rail for Sections `01`, `02`, and `03`.
- **Career Ledger Spine:** Continuous scroll-linked `scaleY` spine (`useScroll` + `useSpring`) drawing down the timeline and illuminating each milestone dot as it enters view.
- **Reveal Safety:** Every scroll-triggered reveal observes an **unclipped outer ref** with `useInView({ once: true, amount: "some" })` plus a viewport-top failsafe so elements already in or above the viewport never stall at `opacity: 0`.

### Layer 4 — Capabilities Accordion & Tactile Controls (`CapabilitiesMatrix.tsx`, `CopyEmailButton.tsx`)
- **Accordion Disclosure:** All 4 capability rows animate smoothly via `AnimatePresence initial={false}` (`height: 0 -> "auto"` + `opacity: 0 -> 1`, `0.32s`, `EASE_OUT`); only the inner `+` icon rotates (`0 -> 45deg`) inside its stationary upright square container.
- **Tactile Buttons (`B6`):** Optical-border hover illumination, `active:scale-[0.97]`, and directional arrow nudge (`translateX(3px)`).
- **Copy Email Morph:** `AnimatePresence mode="wait"` cross-morph with `2px` blur transition (`Copy Email -> Copied ✓`) and live ARIA announcement.

### Layer 5 — Mobile-Tuned Motion & Reduced Motion
- **Mobile Distance Reduction:** Below `768px` (`useIsMobileViewport()`), translate entrance distances are scaled down by `40%` (`0.6×`).
- **Native Browser Scroll:** Zero scroll-hijacking libraries; desktop wheel, trackpad momentum, keyboard navigation, and mobile touch scroll run 100% natively. Anchor jumps calculate exact single-offset scroll positions against the live sticky header height (`56px`).
- **Reduced Motion Compliance:** Under `prefers-reduced-motion: reduce`, ambient canvas stops on a static frame, `MaskedText` and reveals render immediately at `opacity: 1`, hero auto-cycle pauses, smooth scrolling degrades to `auto`, and morph/drawer durations drop to `0s`.
