# MOBILE_MOTION_SPEC.md — Mobile Motion Upgrade Specification (Locked)

**Repository:** `niloykumarmohonta/repositories/portfolio` (root file only)
**Target viewports:** Mobile `390x844` / `< 1024px` upgraded; Desktop `1440x900` frozen.
**Status:** Read-only audit baseline. NO application source, style, or config files were modified to produce this spec.

---

## 0. Read-Only Audit Baseline

### 0.1 Stack & Motion Packages (`package.json`, exact versions)

| Package | Version | Source |
|---|---|---|
| `next` | `^15.2.0` | `package.json:22` |
| `react` / `react-dom` | `^19.0.0` | `package.json:23-24` |
| `tailwindcss` | `^3.4.17` | `package.json:35` (devDependency) |
| `motion` | `^15.0.3` | `package.json:21` — imported as `motion/react` |
| `framer-motion` | **NOT installed** | Absent from `package.json` — unused |
| `lenis` | `^1.3.31` | `package.json:19` |

Motion provider wiring:
- `app/layout.tsx:167-169` — `<ThemeProvider><MotionProvider>{children}</MotionProvider></ThemeProvider>`
- `components/MotionProvider.tsx:9` — `<MotionConfig reducedMotion="user">`
- `components/SmoothScrollProvider.tsx:53-57` — `new Lenis({ lerp: 0.09, duration: 1.15, smoothWheel: true })`; **no `syncTouch`, no `smoothTouch`** touch-scroll config; Lenis is **not initialized** when `prefers-reduced-motion: reduce` matches (`SmoothScrollProvider.tsx:47-50`)

### 0.2 Why Mobile Has No Motion Today

CSS (`app/globals.css`):
- `globals.css:142-151` — `@media (prefers-reduced-motion: reduce)` zeroes `animation-duration`, `animation-iteration-count`, `transition-duration`, and `scroll-behavior`. **No viewport-based (`< 1024px` / `< 640px`) animation suppression exists in CSS.** Mobile motion suppression is done at the component layer via JS flags and Tailwind responsive classes.

JavaScript media-query / touch gates:
- `components/InteractiveGridCanvas.tsx:119-120` — `window.matchMedia("(hover: none), (pointer: coarse)")` touch-device detection
- `components/InteractiveGridCanvas.tsx:147` — `isAmbientMode = !isStaticMode() && (isTouchDevice || width < 1024)`: ambient wave motion **disabled** on touch devices and `< 1024px` (static dots only)
- `components/ProjectIndex.tsx:311-320` — `window.matchMedia("(min-width: 1024px)")` gates `isDesktop` (desktop tier vs mobile filmstrip)
- `components/ProjectIndex.tsx:87, 369, 398` — `window.innerWidth` used for floating preview dimensions/positioning
- `components/ClipRevealImage.tsx:57` — `window.matchMedia("(min-width: 1024px)")` gates desktop-only image parallax
- `components/work/TeardownDrawer.tsx:52` — `window.matchMedia("(max-width: 639px)")` gates bottom-sheet (mobile) vs side-sheet (desktop)
- `components/SmoothScrollProvider.tsx:47` / `components/ThemeProvider.tsx:61` — `window.matchMedia("(prefers-reduced-motion: reduce)")`

Tailwind responsive gates (mobile hides/replaces desktop motion):
- `components/Navbar.tsx:198` (`hidden lg:flex` desktop nav), `:292` (`lg:hidden` mobile drawer trigger), `:330` (`lg:hidden` mobile curtain)
- `components/Hero.tsx:178` (`hidden lg:inline-flex` coordinate telemetry)
- `components/work/ProjectIndex.tsx:630` (`hidden lg:block` desktop featured rows), `:725` (`lg:hidden` mobile filmstrip), `:1083` (`hidden lg:block` desktop preview stage), `:974` / `:1032` (`lg:hidden` mobile-only archive frames/stacks)

`useReducedMotion()` usage (14 client files — all post-mount guarded via `hasMounted` flag except where noted):
- `components/Hero.tsx:23, 133` | `components/Navbar.tsx:44, 45` | `components/ThemeToggle.tsx:18` | `components/capabilities/CapabilitiesMatrix.tsx:61, 68`
- `components/ledger/CareerLedger.tsx:254, 261` | `components/work/ProjectIndex.tsx:241, 287` | `components/contact/DirectContact.tsx:96, 97, 607, 615`
- `components/work/TeardownDrawer.tsx:34, 59` | `components/motion/MaskedText.tsx:35, 44` | `components/motion/ClipRevealImage.tsx:48, 64`
- `components/motion/HairlineRule.tsx:26, 35` | `components/motion/VelocityMarquee.tsx:42, 49`
- `components/hero/InteractiveGridCanvas.tsx:84, 87` | `app/template.js:12` | `app/not-found.js:9`

### 0.3 Interactive Components Inventory (exact file paths)

| Concern | File path | Notes |
|---|---|---|
| Root layout | `app/layout.tsx` | `RootLayout`, theme-init script, `suppressHydrationWarning` |
| Theme provider | `components/ThemeProvider.tsx` | `mounted` post-mount flag; `data-theme-transition` crossfade CSS |
| Smooth scroll provider | `components/SmoothScrollProvider.tsx` | Lenis instance; `scrollTo` with reduced-motion bypass |
| Motion config provider | `components/MotionProvider.tsx` | `MotionConfig reducedMotion="user"` |
| Navbar & mobile nav drawer | `components/Navbar.tsx` | `useScroll` + `useSpring` hairline (46-51); `clipPath` curtain mobile nav (304-441); staggered links (340-361) |
| Hero section | `components/Hero.tsx` | Scroll-kinetic name lines (34-42); `MaskedText` mount stagger (191-210) |
| Hero grid background | `components/hero/InteractiveGridCanvas.tsx` | Canvas pointer/touch ambient grid; static on touch / `< 1024px` |
| 3-Layer Blueprint tab widget / stack filter chips | **NOT in current source** | `Hero.tsx` contains no tablist. E2E test `tests/portfolio.spec.js:273-281` references tablist "Inspect production architecture layers" (tabs "API & RBAC", "Data & Infra") — absent. Slash category filter tabs exist at `components/work/ProjectIndex.tsx:854-891` (`role="tablist"`, WORK_FILTERS ALL/PRODUCTION/FULL-STACK/SYSTEMS) |
| Featured Projects 01–06 | `components/work/ProjectIndex.tsx` | `featuredProjects.slice(0, 6)` (line 258); exactly 6 `"featured": true` in `data/projects.ts:107-362`; desktop rows (626-722), mobile filmstrip (725-783) |
| Additional Shipped Applications | `components/work/ProjectIndex.tsx` | `archiveProjects` (261-264); "Show All" expansion = `archiveExpanded` toggle (274, 788-821) |
| Category filter bar | `components/work/ProjectIndex.tsx:854-919` | `role="tablist"` slash-separated filter chips + `activeStackTag` clear chip (892-913) |
| Technical Teardown drawer/modal | `components/work/TeardownDrawer.tsx` | Portal to `document.body`; bottom-sheet mobile `< 640px` / side-sheet desktop `>= 640px` (171-202) |
| Interactive Workstation CLI modal | **NOT in current source** | E2E test `tests/portfolio.spec.js:132-147` references `#terminal-command-input` and "Launch interactive developer terminal" — absent from `components/ledger/CareerLedger.tsx` |
| Engineering Career Ledger (Experience timeline) | `components/ledger/CareerLedger.tsx` | `useScroll`-drawn `scaleY` spine (263-272, 328-333); `useInView` reveal per milestone (85-89) |
| Verified Engineering Metrics (44, 3+, 19) | **Partially absent** | `Hero.tsx:296` renders `{liveAppCount} LIVE APPS` (19). E2E test `tests/portfolio.spec.js:127-129` expects "Public Repos" / "Years Exp" / "Live Apps" in `#about` — absent from `CareerLedger.tsx` |
| Technical Capabilities & Stack Matrix | `components/capabilities/CapabilitiesMatrix.tsx` | Interactive accordion; `whileTap={scale: 0.99}` |
| Direct Contact section | `components/contact/DirectContact.tsx` | Contact form, copy-email, hairline links; `ColophonFooter` (606-648) |

### 0.4 Animation & Hydration Traps

- **`whileInView`:** Zero occurrences anywhere in the codebase — no `whileInView`-on-`overflow-hidden`/`clip-path` trap exists today.
- **`useReducedMotion()` hydration risk:** All component reads are guarded by a post-mount `hasMounted` flag (`reduceMotion = hasMounted && Boolean(shouldReduceMotion)`), e.g. `Hero.tsx:32-33, 133`. `app/template.js:12` reads `useReducedMotion()` unconditionally but pairs it with `hasMountedOnce` (`template.js:8, 22-23`) so SSR `initial: false` matches the client first render — hydration-safe as-is, but spec below locks the post-mount guard pattern universally.
- **Mobile tap targets:** All mobile controls are `min-h-[44px]` or `w-11 h-11` (44px) — e.g. `Navbar.tsx:292` (menu button), `:367` (nav links `min-h-[48px]`), `TeardownDrawer.tsx:229` (close `min-h-[44px] min-w-[44px]`), `DirectContact.tsx:291, 306, 346, 363, 381, 428, 466, 535` (form/button `min-h-[44px]`/`min-h-[48px]`), `ProjectIndex.tsx:196, 212, 696, 709, 795` (`min-h-[44px]`/`min-h-[56px]`), `CapabilitiesMatrix.tsx:132` (`min-h-[72px]`). **No sub-44px mobile tap targets found.**
- **`whileTap` tactile physics:** scales `0.96` (Navbar, Teardown, DirectContact), `0.97` (ProjectIndex live/teardown), `0.98` (desktop rows/archive), `0.99` (Capabilities) — all gated `reduceMotion ? undefined : {...}`.

---

## 1. Desktop Freeze Rule

Zero changes to desktop (`1440x900`) visual design, colors, typography, or layout geometry in the mobile motion pass. Specifically:

- All desktop-only breakpoints (`lg:` / `xl:` grid columns, `hidden lg:block`, sticky `lg:top-24` index columns, desktop preview stage, desktop `16:10` hover/keyboard preview portal) remain byte-for-byte identical.
- CSS custom properties in `app/globals.css:6-34` (`--bg-paper`, `--ink-primary`, `--accent`, etc.), `tailwind.config.mjs` theme tokens, and `next.config.mjs` are untouched.
- Desktop `clipPath` wipe transitions in `ProjectIndex.tsx:1088-1121` (preview stage) and `:1256-1275` (floating preview) remain unchanged.
- Mobile motion additions must be additive inside `lg:hidden` / `< 1024px` code paths only; any shared component must branch on viewport so desktop behavior is identical before and after.

---

## 2. GPU-Only 60fps Budget (Mobile)

Animate **only** `transform`, `opacity`, and `clip-path` on mobile. Zero `backdrop-blur` on mobile scroll containers.

- No `backdrop-blur`, no `blur` transitions, no `box-shadow`/`drop-shadow` animation, no `margin`/`width`/`height`/`top`/`left` layout-property animation on mobile scroll paths.
- Scroll-linked values (e.g. hairline `scaleX`, spine `scaleY`, filmstrip `scale`/`opacity`, image `scale`) must be driven by `useScroll`/`useTransform`/`useSpring` → inline `style` motion values, not CSS class transitions.
- `will-change-transform` / `will-change-[clip-path]` retained on animated mobile elements (already present: `Navbar.tsx:330`, `ProjectIndex.tsx:139, 150`, `CareerLedger.tsx:193, 331`).
- Lenis on mobile must not paint `backdrop-blur`; scroller remains the document/body with `overflow-x-clip` (`app/layout.tsx:158`, `PortfolioShell.tsx:26`).

---

## 3. Reveal Safety Architecture

Every scroll reveal on mobile must satisfy all of the following:

1. Attach `useInView({ once: true, amount: "some" })` to an **unclipped outer ref** (the ref element itself must not carry `overflow-hidden`; the clip/mask is inside).
2. Add a mount/scroll viewport-top failsafe: `rect.top <= window.innerHeight + 60` (with `rect.height > 0 || rect.bottom <= window.innerHeight + 60` guard) so no mobile element can remain stuck at `opacity: 0` or `scale: 0` / `clipPath: inset(100%...)` when already in or above the viewport.
3. Failsafe must run on mount (`requestAnimationFrame`), `scroll` (passive), and `resize` (passive), and clean up all listeners/RAF on unmount.
4. When `prefers-reduced-motion: reduce` is active, content renders immediately visible (no `initial` hidden state).
5. Existing compliant patterns to mirror: `components/motion/MaskedText.tsx:45-81` (failsafe lines 59-68), `components/motion/HairlineRule.tsx:36-72`, `components/motion/ClipRevealImage.tsx:66-102`, `components/ledger/CareerLedger.tsx:85-129, 142`.

Currently revealed-via-clip-path mobile elements that must comply:
- `components/Navbar.tsx:330-341` mobile curtain `clipPath` (outer `<motion.nav>` carries `overflow-hidden` — the `clipPath` animates on the unclipped `motion.nav` itself; acceptable, but add viewport-top failsafe so curtain never sticks open/closed offscreen).
- `components/motion/ClipRevealImage.tsx:128-137` outer `clipPath` reveal — already has failsafe (lines 80-102).
- `components/motion/MaskedText.tsx:100-113` inner `y: "110%"` — outer ref unclipped, failsafe present (lines 56-81).
- `components/work/ProjectIndex.tsx:1088-1121` desktop-only preview clip-path (frozen by Desktop Freeze Rule; mobile does not render this tier).

---

## 4. Hydration-Safe Reduced Motion

Guard every `useReducedMotion()` read behind a post-mount state flag:

```ts
const shouldReduceMotion = useReducedMotion();
const [hasMounted, setHasMounted] = useState(false);
useEffect(() => setHasMounted(true), []);
const reduceMotion = hasMounted && Boolean(shouldReduceMotion);
```

- On the server and first client render before mount: `reduceMotion === false`, so animated elements use the same `initial`/`animate` values as SSR HTML — no hydration mismatch.
- After mount, if `prefers-reduced-motion: reduce` is active: disable all parallax/scroll-linked transforms (`InteractiveGridCanvas.tsx:145` static mode, `ClipRevealImage.tsx:111` `isParallaxActive`, `Hero.tsx:134` `enableScrollKinetic`, `DirectContact.tsx:107` `finaleScale`), bypass all travel (`duration: 0`), and render content immediately visible (`opacity: 1`, `scale: 1`, `clipPath: inset(0% 0% 0% 0%)`, `y: 0%`).
- `MotionConfig reducedMotion="user"` (`components/MotionProvider.tsx:9`) remains at root; component-level `hasMounted` guards are the source of truth for `initial`/`animate` branching.
- `@media (prefers-reduced-motion: reduce)` in `globals.css:142-151` remains as a CSS backstop (zero durations).

Files requiring the post-mount guard pattern (already compliant; lock for all future edits): every file listed in 0.2. `app/template.js:12` must keep `hasMountedOnce` gating (`template.js:22-23`).

---

## 5. Component-by-Component Mobile Choreography Map

Exact file paths → mobile (`< 1024px`, target `390x844`) choreography:

### 5.1 Sticky header scroll-progress hairline + `clipPath` curtain mobile nav drawer with staggered links

**File:** `components/Navbar.tsx`

- Hairline: `useScroll()` (line 46) + `useSpring(scrollYProgress, {...})` (47-51) → `motion.div` `style={{ scaleX }}` at `Navbar.tsx:175-179`. Mobile: keep hairline; `motion-reduce:hidden` under reduced motion.
- Mobile drawer trigger: `motion.button` `lg:hidden` (`Navbar.tsx:280-299`, `w-11 h-11` = 44px), `whileTap={reduceMotion ? undefined : { scale: 0.96 }}` (282).
- Curtain: `AnimatePresence` + `motion.nav` `lg:hidden` `overflow-hidden will-change-[clip-path]` (`Navbar.tsx:304-341`):
  - `initial` `clipPath: "inset(0% 0% 100% 0%)"` → `animate` `clipPath: "inset(0% 0% 0% 0%)"` → `exit` back to `inset(0% 0% 100% 0%)` (310-324), `duration: 0.45`, `EASE_EDITORIAL`.
  - Staggered links: `motion.a` `initial y: "100%"` → `animate y: "0%"`, `delay: 0.06 + idx * 0.05` (340-361), `min-h-[48px]` (367), `whileTap={scale: 0.96}` (362).
- Add viewport-top failsafe so curtain animation never desyncs on mobile resize/orientation change.

### 5.2 Above-the-fold Hero mount stagger + `layoutId` gliding active tab pill + `AnimatePresence` panel transition on `3-Layer Blueprint`

**File:** `components/Hero.tsx` (+ intended `3-Layer Blueprint` tab widget location)

- Mount stagger: `MaskedText` lines (`Hero.tsx:191-210`) use `useInView({ once: true, amount: "some" })` via `MaskedText.tsx:45-48` + viewport-top failsafe (`MaskedText.tsx:56-68`). Hero name `NILOY KUMAR` / `MOHONTA` stagger `delay`, `delay={0.07}` (196, 207).
- Scroll-kinetic lines: `useScroll`/`useTransform` (34-42) → `x` on `motion.span` (194, 202), `scale`/`opacity` on content wrapper (148-152), gated by `enableScrollKinetic` (134).
- **Gap:** `Hero.tsx` contains **no** tablist/`layoutId` active tab pill / `AnimatePresence` panel transition today. E2E test `tests/portfolio.spec.js:273-281` expects a tablist named "Inspect production architecture layers" (tabs "API & RBAC", "Data & Infra") inside `#top`. Implement this widget inside `components/Hero.tsx` using `layoutId` pill + `AnimatePresence` panel transition, gated mobile-only; desktop Freeze Rule unaffected.
- Reduced motion: `shouldReduceMotion` (23) → `enableScrollKinetic = !reduceMotion` (134); all `style={...}` fall back to `undefined` (149-151, 194, 202).

### 5.3 Mobile `snap-x` category filter rail with `layoutId` pill + smooth `AnimatePresence` project filtering + subtle scroll-linked image scale (`1.04 -> 1.0`) on project cards

**File:** `components/work/ProjectIndex.tsx`

- Filmstrip rail: `lg:hidden` container `ref={filmstripRef}` `overflow-x-auto snap-x snap-mandatory no-scrollbar` (`ProjectIndex.tsx:725-751`), `KineticFilmstripSlide` items `w-[84vw] snap-center` (134-140).
- Scroll-linked slide scale/opacity: `useScroll({ target: slideRef, container: containerRef, axis: "x" })` (119-124) → `scale`/`opacity` `0.93 -> 1 -> 0.93` (126-127), image `x: "-5% -> 5%"` (128), gated by `useKinetic = mounted && !reduceMotion` (131, 138-148).
- Swipe progress: `scaleX` hairline `filmstripProgressScaleX` (289-303, 769-778) — mobile `1 -> mobileProgressScale` under reduced motion.
- Category filter rail: `role="tablist"` slash-separated chips ALL/PRODUCTION/FULL-STACK/SYSTEMS (`ProjectIndex.tsx:854-891`), `min-h-[44px]` tabs (880), `activeStackTag` clear chip (892-913). Mobile: keep tabs as a scrollable `snap-x` rail if extended; `layoutId` pill on active filter.
- Project filtering: `AnimatePresence initial={false}` archive panel (`ProjectIndex.tsx:823-825`) height/opacity — mobile: switch to `opacity` + `scale` (transform-only) instead of `height: "auto"` to avoid layout thrashing on `< 1024px`.
- `whileTap={scale: 0.97}` on LIVE/TEARDOWN (`ProjectIndex.tsx:194, 208`); `scale: 0.98` on desktop rows/archive (658, 706, 792).

### 5.4 Mobile `< 640px` spring bottom-sheet drawers (`y: "100%" -> 0%`, drag-to-dismiss handle) for `Technical Teardown` and `Interactive Workstation CLI`

**File:** `components/work/TeardownDrawer.tsx`

- Mobile detection: `window.matchMedia("(max-width: 639px)")` → `isMobile` (51-57).
- Sheet: `motion.aside` `data-drawer-mode="bottom-sheet"` (`TeardownDrawer.tsx:171-202`):
  - `initial` `isMobile ? { y: "100%", x: 0 } : { x: "100%", y: "0%" }` (177-183) → `animate { x: "0%", y: "0%" }` (184-188) → `exit` mirror (189-195).
  - Mobile duration `0.48`, desktop `0.52`, `EASE_EDITORIAL` (196-199), `will-change-transform` (201).
  - Mobile is `h-[92dvh] max-h-[92dvh]` with `overflow-hidden`; body scroll locked (`document.body.style.overflow = "hidden"`, 87).
- Drag handle: `h-[2px] w-10` bar at `TeardownDrawer.tsx:207` (`sm:hidden`).
- Close: `motion.button` `min-h-[44px] min-w-[44px]` (229), `whileTap={scale: 0.96}` (225).
- **Gap:** `Interactive Workstation CLI` modal/bottom-sheet does not exist in source (E2E test `tests/portfolio.spec.js:132-147` references `#terminal-command-input`). Implement as the same bottom-sheet pattern in `components/ledger/CareerLedger.tsx` (or a new `components/ledger/WorkstationCLI.tsx`), `< 640px` `y: "100%" -> 0%`, drag handle, `whileTap` 44px targets.
- Reduced motion: `opacity` only, `duration: 0` (178-180, 186-187, 190-191).

### 5.5 Scroll-drawn vertical timeline spine (`scaleY` via `useScroll`) on `Engineering Career Ledger` + viewport-triggered rolling `tabular-nums` counters on `44`, `3+`, `19`

**File:** `components/ledger/CareerLedger.tsx`

- Spine: `useScroll({ target: timelineRef, offset: ["start 75%", "end 65%"] })` (263-266) → `useSpring` → `spineScaleY` (268-272) → `motion.div` `data-career-spine` `style={{ scaleY: reduceMotion ? 1 : spineScaleY }}` (`CareerLedger.tsx:328-333`), `will-change-transform` (331).
- Milestone reveal: `LedgerMilestoneItem` `useInView(itemRef, { once: true, amount: 0.15 })` (85), `useInView(nodeRef, {...margin: "0px 0px -22% 0%"})` (86-89), reveal/ignite state (82-83, 144-145).
- **Viewport-top failsafe already present:** `CareerLedger.tsx:108-116` (`rect.top <= window.innerHeight + 60`) and `:123-128`, RAF + passive scroll/resize listeners (132-135, 137-141). Mirror exactly for any new mobile reveals.
- **Gap:** Rolling `tabular-nums` counters `44` (public repos), `3+` (years exp), `19` (live apps) do **not** exist in `CareerLedger.tsx` source. E2E test `tests/portfolio.spec.js:127-129` expects "Public Repos" / "Years Exp" / "Live Apps" in `#about`. Implement viewport-triggered counters (`useInView { once: true }` + failsafe, `tabular-nums`, roll on mount when in view, reduced motion = instant final value) inside `components/ledger/CareerLedger.tsx`; `19` is sourced from `Hero.tsx:296` `liveAppCount` prop today.

### 5.6 Universal `whileTap={{ scale: 0.97 }}` tactile press physics and `>= 44px` tap targets on all mobile controls

- Standardize mobile press scale to `0.97` (project card actions) / `0.96` (nav, drawer, contact, teardown controls) / `0.99` (capabilities triggers), all `reduceMotion ? undefined : { scale: N }` with spring `TACTILE_BUTTON_SPRING` / `TACTILE_SPRING`.
- Existing `whileTap` call sites (lock scale values; do not add new animation properties):
  - `components/Navbar.tsx:282, 362, 425`
  - `components/work/ProjectIndex.tsx:194, 208, 658, 706, 792`
  - `components/work/TeardownDrawer.tsx:225, 376`
  - `components/contact/DirectContact.tsx:299, 344, 361, 379, 530, 633`
  - `components/capabilities/CapabilitiesMatrix.tsx:127`
- Tap targets: every mobile interactive element must render `min-h-[44px]` minimum (44px) — `w-11 h-11` = 44px accepted for icon buttons. Verify no `h-1[0-3]` / `min-h-[3xpx]` controls remain on mobile (audit found none).

---

## 6. Verification Contract

Before any mobile motion change is merged, the following must pass with **zero** application source/config changes beyond the motion pass:

1. `npx tsc --noEmit` — clean, zero type errors.
2. `npm run lint` (`next lint`) — clean, zero errors/warnings introduced.
3. `npm run build` (`next build`) — clean production build.
4. Playwright against `npm run start` (`next start`) at both viewports:
   - Mobile `390x844`
   - Desktop `1440x900`
   - Themes: Light, Dark
   - Motion: default + `prefers-reduced-motion: reduce`
5. Playwright checks (each viewport × theme × motion setting):
   - `CLS === 0` (no layout shift from reveals/filters/drawers)
   - Zero console errors and zero hydration errors
   - Zero horizontal overflow (`document.documentElement.scrollWidth <= clientWidth`)
   - Zero stuck `opacity: 0` elements (all sections `#top`, `#work`, `#about`, `#services`, `#contact`, `footer` render `opacity > 0.95` when scrolled into view — mirrors `tests/portfolio.spec.js:328-343`)
   - No element remains at `clipPath: inset(100% 0% 0% 0%)` or `scale: 0` after scroll reveals fire (reveal safety failsafe)
   - All mobile tap targets `>= 44px`
   - `npx tsc --noEmit`, `npm run lint`, `npm run build` green in CI before Playwright runs

---

## 7. Known Gaps vs. Requested Inventory (Audit Honesty Notes)

The following items from the choreography request are **referenced by `tests/portfolio.spec.js` but absent from current source** — they must be created as new components during the implementation pass (this spec is read-only; no source created here):

1. **3-Layer Blueprint tab widget / `layoutId` active tab pill** — E2E `tests/portfolio.spec.js:273-281` expects tablist "Inspect production architecture layers" inside `#top`; `components/Hero.tsx` has none. Map to `components/Hero.tsx`.
2. **Interactive Workstation CLI modal / terminal** — E2E `tests/portfolio.spec.js:132-147` expects `#terminal-command-input` + "Launch interactive developer terminal"; `components/ledger/CareerLedger.tsx` has none. Map to `components/ledger/CareerLedger.tsx` (or new `components/ledger/WorkstationCLI.tsx`).
3. **Rolling `tabular-nums` counters `44`, `3+`, `19`** — E2E `tests/portfolio.spec.js:127-129` expects "Public Repos"/"Years Exp"/"Live Apps" in `#about`; absent from `CareerLedger.tsx`. `19` exists as `liveAppCount` in `Hero.tsx:296`. Map counters to `components/ledger/CareerLedger.tsx`.
4. **"Show All 19" literal label** — current archive toggle reads `ARCHIVE — {n} MORE DEPLOYMENTS` / `COLLAPSE ARCHIVE` (`ProjectIndex.tsx:797-801`); no literal "Show All 19" text exists. Keep existing label; total = 6 featured + 13 archive = 19 (`data/projects.ts:107-362`).

---

**End of specification.** This file is the contract for the next implementation pass. Do not edit application source, styles, or config in this step.
