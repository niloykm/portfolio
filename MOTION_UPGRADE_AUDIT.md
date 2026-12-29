# MOTION_UPGRADE_AUDIT.md — Read-Only UI/UX Motion Audit

**Scope:** `Navbar.tsx`, `ProjectIndex.tsx`, `TeardownDrawer.tsx`, `CareerLedger.tsx`, `CapabilitiesMatrix.tsx`, `DirectContact.tsx` (+ `ColophonFooter`), shared components `CopyEmailButton.tsx`, `ProjectLogoBadge.tsx`, `ThemeToggle.tsx`, `PortfolioLogo.tsx`, and root layout.

**Read-only:** No files were modified during this audit.

---

## 1. Root Motion Provider & Reduced-Motion Compliance

### `<MotionConfig reducedMotion="user">` at root — CONFIRMED

- `components/MotionProvider.tsx` mounts `<MotionConfig reducedMotion="user">` and wraps `children`.
- `app/layout.tsx` renders `<ThemeProvider><MotionProvider>{children}</MotionProvider></ThemeProvider>` at the `<body>` level.
- **Result:** `<MotionConfig reducedMotion="user">` **is mounted at the root layout** and covers the entire app. ✅ PASS.

### Touch-device (< 1024px) hover breakage — REVIEW NEEDED

Several interactive elements rely on **CSS-only `:hover`** pseudo-classes (via `group-hover:` / `hover:`) with **no tap/active/focus fallback**. On touch devices (< 1024px), `:hover` does not reliably trigger and can "stick" after a tap. Elements affected:

- `Navbar.tsx:255` — wordmark link (`hover:opacity-85`, pure CSS `transition-opacity duration-200`).
- `Navbar.tsx:279-283` — desktop nav links (`hover:text-[var(--ink-primary)]`, pure CSS `transition-colors duration-200`).
- `Navbar.tsx:348` — "Get in Touch" ArrowUpRight (`group-hover:translate-x-[3px]`, CSS `transition-transform duration-150`).
- `ProjectIndex.tsx:144` — featured plate root (`hover:border-[var(--accent-border)]`, CSS `transition-[border-color,background-color] duration-200`).
- `ProjectIndex.tsx:160` — screenshot image (`group-hover:scale-[1.025]`, CSS `transition-transform duration-500 ease-[...]`).
- `ProjectIndex.tsx:242` / `910` / `1088` — "Live Demo" ArrowUpRight (`group-hover/btn:translate-x-[3px]`, CSS `transition-transform duration-150`).
- `ProjectIndex.tsx:256` / `928` / `1105` — "Teardown" Plus icon (`group-hover/btn:rotate-90`, CSS `transition-transform duration-150`).
- `ProjectIndex.tsx:850-854` — archive ledger rows (`hover:border-[var(--accent-border)]`, CSS `transition-[background-color,border-color] duration-200`).
- `ProjectIndex.tsx:588-589` — category tabs (`hover:text-[var(--ink-primary)]`, pure CSS).
- `ProjectIndex.tsx:638-639` — stack chips (`hover:border-... hover:text-...`, CSS).
- `ProjectIndex.tsx:653` — "Clear All" button (`hover:text-...`, CSS `transition-colors`).
- `ProjectIndex.tsx:684` — clear-search button (`hover:text-... hover:bg-...`, CSS `transition-colors`).
- `ProjectIndex.tsx:770` — archive expand Plus (`group-hover:rotate-90`, CSS `transition-transform duration-150`).
- `DirectContact.tsx:240` — mailto link (`hover:text-[var(--accent-hover)]`, CSS `transition-colors duration-150`).
- `DirectContact.tsx:260` / `277` / `293` — profile/resume link ArrowUpRight/Download icons (`group-hover:text-... group-hover:translate-x-[3px]`, CSS `transition-transform duration-150`).
- `DirectContact.tsx:339` / `378` / `415` — form inputs (`hover:border-[var(--ink-secondary)]`, CSS `transition-[border-color,box-shadow,background-color] duration-150`).
- `DirectContact.tsx:453` — Send icon (`group-hover:translate-x-[3px]`, CSS `transition-transform duration-150`).
- `DirectContact.tsx:314-316` — "Download CV" link (`group-hover:translate-y-[2px]`, CSS `transition-transform duration-150`).
- `DirectContact.tsx:556` — Back to Top ArrowUp (`group-hover:-translate-y-[2px]`, CSS `transition-transform duration-150`).
- `CapabilitiesMatrix.tsx:122-126` — capability row root (`hover:border-[var(--accent-border)]`, CSS `transition-[background-color,border-color] duration-200`).
- `CapabilitiesMatrix.tsx:146` / `159-163` — accordion trigger index text & icon square (`group-hover:text-... group-hover:border-...`, CSS `transition-colors duration-200`).
- `ThemeToggle.tsx:68` — mobile variant button (`hover:border-... hover:bg-... hover:text-...`, CSS `transition-[background-color,color,border-color,transform] duration-200`).

**Finding:** No `<motion>` element pairs `whileHover` with `whileTap` on these pure-CSS hover surfaces. On touch (< 1024px) there is **no active/tap feedback** and hover states may persist after tap. Recommended fix: add `whileTap={reduceMotion ? undefined : { scale: 0.97 }}` (matching `SPRING_TACTILE`) or convert CSS `:hover` to `whileHover` on `<motion>` components; pair with `pointer-events` / `@media (hover: hover)` guards where appropriate.

---

## 2. Interactive Elements Lacking Hover / Active / Focus-Visible Transitions

### Navbar.tsx

| # | Element | File:Line | Current state | Missing |
|---|---------|-----------|---------------|---------|
| 1 | Wordmark link (`<a href="#top">`) | `Navbar.tsx:252-258` | Pure CSS `hover:opacity-85 transition-opacity duration-200` | No `whileHover`/`whileTap`/`focus-visible` motion; no focus-visible ring |
| 2 | Desktop nav links (`<a>` in `NAV_ITEMS.map`) | `Navbar.tsx:273-308` | Pure CSS `hover:text-[var(--ink-primary)] transition-colors duration-200` | No motion hover/tap; active state is static color only |
| 3 | "Get in Touch" CTA link | `Navbar.tsx:341-352` | Pure CSS (group-hover arrow translate) | No `whileTap`; no focus-visible outline |
| 4 | Search / Command button | `Navbar.tsx:328-339` | `<button>` with no motion props, no focus-visible styling | No hover/tap/focus-visible transition |
| 5 | Mobile drawer trigger | `Navbar.tsx:356-375` | `whileTap` present ✅ but no `focus-visible` outline | Missing `focus-visible` ring |
| 6 | Mobile nav links (`<motion.a>`) | `Navbar.tsx:408-454` | `whileTap` present ✅ | No `focus-visible` outline |
| 7 | Resume PDF link (`<motion.a>`) | `Navbar.tsx:483-519` | `whileTap` present ✅ | No `focus-visible` outline |
| 8 | Mobile "Quick Jump" search button | `Navbar.tsx:466-476` | `<button>` no motion, no focus-visible | No hover/tap/focus-visible |
| 9 | Scroll-progress hairline (`<motion.div>`) | `Navbar.tsx:243-248` | Decorative, `pointer-events-none` | N/A (non-interactive) |

### ProjectIndex.tsx

| # | Element | File:Line | Current state | Missing |
|---|---------|-----------|---------------|---------|
| 10 | Featured plate root (`<motion.article>`) | `ProjectIndex.tsx:130-145` | CSS `hover:border-[var(--accent-border)]` only | No `whileHover`/`whileTap` lift; no focus-visible ring (plate is not itself focusable) |
| 11 | Live Demo link (`<a>`) | `ProjectIndex.tsx:233-246` | CSS group-hover arrow translate; `focus-visible:outline-2` present ✅ | No `whileTap` on the link itself |
| 12 | Teardown button | `ProjectIndex.tsx:248-260` | `focus-visible:outline-2` present ✅ | No `whileTap`; arrow rotate is CSS-only |
| 13 | Category tab buttons | `ProjectIndex.tsx:577-609` | `focus-visible:outline-2` present ✅; CSS hover | No `whileTap` spring; `layoutId` pill motion only on active |
| 14 | Stack chip buttons | `ProjectIndex.tsx:625-646` | `active:scale-[0.97]` ✅; `focus-visible:outline-2` ✅; CSS hover | No `whileHover`/`whileTap` motion (CSS `active:` only) |
| 15 | "Clear All" button | `ProjectIndex.tsx:650-658` | CSS `hover:text-...` `transition-colors` | No `whileTap`; no focus-visible |
| 16 | Clear-search (X) button | `ProjectIndex.tsx:680-688` | CSS `hover:text-... hover:bg-...` | No `whileTap`; no focus-visible |
| 17 | Archive expand button | `ProjectIndex.tsx:749-780` | `focus-visible:outline-2` present ✅; CSS `group-hover:rotate-90` | No `whileTap` |
| 18 | Archive ledger row `<li>` | `ProjectIndex.tsx:834-855` | `cursor-pointer`, CSS hover border | Not a button/link; no `whileTap`; no focus handling beyond `onFocus` state |
| 19 | Archive "Live Demo" / "Teardown" (sidebar) | `ProjectIndex.tsx:1080-1109` | CSS group-hover icons; `focus-visible` missing on both | No `whileTap`; no focus-visible outline |
| 20 | Search input (`<input type="search">`) | `ProjectIndex.tsx:671-678` | CSS `transition-[border-color,box-shadow] duration-150` | No `focus-visible` outline override (relies on global) |

### TeardownDrawer.tsx

| # | Element | File:Line | Current state | Missing |
|---|---------|-----------|---------------|---------|
| 21 | Close button | `TeardownDrawer.tsx:257-271` | `focus-visible:outline-2` present ✅ | No `whileTap` (static press) |
| 22 | Scrim (`<motion.div onClick={onClose}>`) | `TeardownDrawer.tsx:197-209` | Dismiss target; no hover/tap | N/A (backdrop) |
| 23 | "Visit Live Deployment" link | `TeardownDrawer.tsx:428-440` | `focus-visible:outline-2` present ✅; CSS group-hover arrow | No `whileTap` |

### CareerLedger.tsx

| # | Element | File:Line | Current state | Missing |
|---|---------|-----------|---------------|---------|
| 24 | Milestone dot (`<motion.span>`) | `CareerLedger.tsx:167-192` | CSS `group-hover:border-[var(--accent)]` | No `whileTap`; dot is `aria-hidden` decorative |
| 25 | Milestone content card (`<motion.div>`) | `CareerLedger.tsx:194-204` | CSS `hover:border-[var(--accent-border)]` | Card is not focusable; no `whileTap` |
| 26 | "Download CV" link (`<a>` in SectionRail footer) | `CareerLedger.tsx:311-323` | `focus-visible:outline-2` present ✅; CSS `group-hover:translate-y-[2px]` | No `whileTap` |

### CapabilitiesMatrix.tsx

| # | Element | File:Line | Current state | Missing |
|---|---------|-----------|---------------|---------|
| 27 | Accordion trigger (`<motion.button>`) | `CapabilitiesMatrix.tsx:129-177` | `whileTap` present ✅; `focus-visible:outline-2` present ✅ | None — well implemented |
| 28 | Capability row container | `CapabilitiesMatrix.tsx:118-127` | CSS `hover:border-[var(--accent-border)]` | Row is not itself interactive (trigger is the button); CSS hover only |

### DirectContact.tsx (+ ColophonFooter)

| # | Element | File:Line | Current state | Missing |
|---|---------|-----------|---------------|---------|
| 29 | Name/Email/Message inputs | `DirectContact.tsx:322-341`, `360-379`, `399-417` | CSS `hover:border-[var(--ink-secondary)]` `transition-[...] duration-150` | `focus-visible:border-[var(--accent)]` present ✅; no motion `whileFocus` (CSS-only, acceptable for inputs) |
| 30 | Send button (`<button type="submit">`) | `DirectContact.tsx:434-459` | `focus-visible:outline-2` present ✅; CSS `group-hover:translate-x-[3px]` on icon | No `whileTap` on the button itself |
| 31 | Mailto email link | `DirectContact.tsx:238-243` | CSS `hover:text-[var(--accent-hover)]` | No `whileTap`; no focus-visible ring (has `focus-visible:outline-2` ✅ actually present) |
| 32 | GitHub / LinkedIn / Resume links | `DirectContact.tsx:252-298` | CSS `group-hover` icon translates | No `whileTap`; `focus-visible` missing on the `<a>` elements |
| 33 | Back to Top (`<motion.button>`) | `DirectContact.tsx:547-560` (ColophonFooter) | `whileTap` present ✅ (`SPRING_TACTILE`) | None — well implemented |
| 34 | CopyEmailButton (`<button>`) | `CopyEmailButton.tsx:84-95` | `focus-visible:outline-2` present ✅; morph via `AnimatePresence` | No `whileTap` (morph is state-driven, not gesture) |

### Shared components

| # | Element | File:Line | Current state | Missing |
|---|---------|-----------|---------------|---------|
| 35 | ThemeToggle (navbar variant) | `ThemeToggle.tsx:79-91` | `<button>` no motion props | No `whileTap`; no focus-visible outline |
| 36 | ThemeToggle (mobile variant) | `ThemeToggle.tsx:62-75` | CSS `active:scale-[0.98]` + `hover:` transitions | No `whileTap` motion; `focus-visible` missing |
| 37 | ProjectLogoBadge (`<motion.span>`) | `ProjectLogo.tsx:457-479` | `whileHover` present ✅; `whileTap` missing | `whileHover: { y: -1.5, scale: 1.04 }` present; **no `whileTap`** for press feedback |
| 38 | PortfolioLogo | `PortfolioLogo.tsx` | Static SVG; no interactivity | N/A |

---

## 3. Inconsistent Transition Durations, Easing, & Mixed CSS/Motion Implementations

### Duration inconsistencies (identical interactions, different values)

| Interaction | Duration(s) found | Files:Lines | Assessment |
|-------------|-------------------|-------------|------------|
| Button press / `whileTap` transition | `0.14` | `Navbar.tsx:359` | |
| Button press / `whileTap` transition | `0.12` | `CapabilitiesMatrix.tsx:136` | Minor variance (0.12 vs 0.14) — acceptable but not tokenized |
| Button press / `whileTap` transition | `0` (reduceMotion) | everywhere | Consistent |
| Arrow nudge (`translate-x-[3px]`) | `duration-150` (150ms) | `Navbar.tsx:348`, `ProjectIndex.tsx:242/910/1088`, `DirectContact.tsx:260/277/293/453` | Consistent CSS value |
| Icon rotate (`rotate-90`) | `duration-150` (150ms) | `ProjectIndex.tsx:256/928/1105/770` | Consistent CSS value |
| Accordion panel open/close | `0.32` | `CapabilitiesMatrix.tsx:201` | |
| Archive panel open/close | `0.34` | `ProjectIndex.tsx:806` | 0.32 vs 0.34 — near-identical interactions, not unified |
| Teardown drawer | `DURATION.drawer = 0.44` | `TeardownDrawer.tsx:236` | Uses token ✅ |
| Featured plate entrance | `0.48` | `ProjectIndex.tsx:142` | |
| Milestone content reveal | `0.46` | `CareerLedger.tsx:201` | |
| Milestone dot ignite | `0.42` | `CareerLedger.tsx:183` | |
| Drawer section reveals | `0.34` | `TeardownDrawer.tsx:326/352/384/406` | Consistent within drawer |
| Nav curtain open/close | `0.28` | `Navbar.tsx:398` | |
| Mobile nav link stagger | `0.38` | `Navbar.tsx:427/504` | |
| Copy email morph | `0.2` | `CopyEmailButton.tsx:111` | |
| Theme icon crossfade | `THEME.crossfade * 0.65` = `0.247` | `ThemeToggle.tsx:48` | Computed, not a token |

**Finding:** Durations are scattered as raw literals (0.12, 0.14, 0.2, 0.28, 0.32, 0.34, 0.36, 0.38, 0.42, 0.46, 0.48, 0.65-derived) rather than drawn from the `DURATION` token object in `lib/motion.ts` (`fast: 0.24`, `base: 0.52`, `slow: 0.78`, `drawer: 0.44`). Only `TeardownDrawer.tsx` uses `DURATION.drawer`. **No single source of truth for micro-interaction durations.**

### Easing inconsistencies

| Easing | Files:Lines | Assessment |
|--------|-------------|------------|
| `EASE_OUT` = `[0.23, 1, 0.32, 1]` | `Navbar.tsx:304/398/428/505`, `ProjectIndex.tsx:142/806/1046`, `TeardownDrawer.tsx:326/352/384/406`, `CapabilitiesMatrix.tsx:170/201`, `CareerLedger.tsx:183/201` | Dominant, consistent ✅ |
| `EASE_DRAWER` = `[0.32, 0.72, 0, 1]` | `TeardownDrawer.tsx:237` | Correctly scoped to drawer ✅ |
| `SPRING_TACTILE` / `SPRING_LOGO` / `SPRING_PILL` | `DirectContact.tsx:550`, `ProjectLogo.tsx:468`, `ProjectIndex.tsx:596` | Used for tactile/logo/pill only ✅ |
| `EASE_EDITORIAL` (= `EASE_OUT`) | `ThemeToggle.tsx:48` | Consistent |
| CSS `ease-[cubic-bezier(0.23,1,0.32,1)]` | `ProjectIndex.tsx:160` (screenshot) | Matches `EASE_OUT` but written as raw CSS — mixed implementation |
| CSS `transition-transform duration-150` (default ease) | `Navbar.tsx:348`, `ProjectIndex.tsx:242/256/910/928/1088/1105`, `DirectContact.tsx:260/277/293/453` | Browser default `ease` — NOT `EASE_OUT`. Mixed easing for identical arrow-nudge micro-interactions |
| CSS `transition-opacity duration-200` / `transition-colors duration-200` / `transition-[...] duration-200` | many | Browser default `ease` |

**Finding:** CSS-driven hover/tap effects use the browser default `ease` timing function, while Motion-driven entrances use `EASE_OUT`. Identical micro-interactions (e.g., arrow nudge `translate-x-[3px]`) therefore have **different easing** depending on whether they're implemented in CSS or Motion.

### Mixed CSS / Motion implementations

| Interaction | CSS version | Motion version | Files |
|-------------|-------------|----------------|-------|
| Arrow nudge `translate-x-[3px]` | `group-hover:translate-x-[3px] transition-transform duration-150` | — | `Navbar.tsx:348`, `ProjectIndex.tsx:242/910/1088`, `DirectContact.tsx:260/277/293/453` |
| Icon rotate `rotate-90` | `group-hover/btn:rotate-90 transition-transform duration-150` | — | `ProjectIndex.tsx:256/928/1105/770` |
| Hover border / background | `hover:border-[...] transition-[border-color,...] duration-200` | — | `ProjectIndex.tsx:144/850`, `CapabilitiesMatrix.tsx:122`, `DirectContact.tsx:inputs` |
| Button press `scale` | `active:scale-[0.97]` / `active:scale-[0.98]` | `whileTap={... scale: 0.96/0.97}` | `ProjectIndex.tsx:633` (CSS active) vs `Navbar.tsx:358/432/509`, `CapabilitiesMatrix.tsx:134`, `DirectContact.tsx:549` (Motion whileTap) |
| Hover lift | CSS `group-hover:border-...` | `whileHover={y: -1.5, scale: 1.04}` | `ProjectLogo.tsx:467` (Motion) vs `CapabilitiesMatrix.tsx:122` (CSS) |

**Finding:** The codebase mixes CSS `transition-*` / `hover:` / `active:` / `group-hover:` with Framer Motion `whileHover`/`whileTap`/`animate` for the same interaction families. This makes the motion system hard to maintain and causes inconsistent easing/duration across devices.

### useReducedMotion hydration pattern inconsistency

All components guard motion with `hasMounted && Boolean(shouldReduceMotion)`. This means during SSR/hydration (before mount), `reduceMotion` is `false`, so full motion plays on first paint until hydration resolves. This is consistent across files but is a potential layout-shift/reduced-motion-violation flash on first load. Noted for awareness; not a defect in the files audited.

---

## 4. Prioritized List of Exact File Paths & Line Numbers to Update

### P0 — Accessibility / touch-breakage (focus-visible + touch tap feedback)

| Priority | File:Line | Element | Fix |
|----------|-----------|---------|-----|
| P0 | `Navbar.tsx:328-339` | Search / Command button | Add `focus-visible:outline-2 ... outline-[var(--accent)]`; add `whileTap` via `motion.button` |
| P0 | `Navbar.tsx:466-476` | Mobile "Quick Jump" button | Add `focus-visible` ring + `whileTap` |
| P0 | `DirectContact.tsx:252-298` | GitHub/LinkedIn/Resume `<a>` links | Add `focus-visible:outline-2 ... outline-[var(--accent)]` and `whileTap` |
| P0 | `ProjectIndex.tsx:1080-1109` | Archive sidebar Live Demo / Teardown | Add `focus-visible:outline-2` to both; add `whileTap` |
| P0 | `ThemeToggle.tsx:62-75` (mobile) & `79-91` (navbar) | Theme toggle buttons | Add `focus-visible` outline; add `whileTap` |

### P1 — Convert CSS-only hover/tap to Motion (consistency + touch reliability)

| Priority | File:Line | Element | Fix |
|----------|-----------|---------|-----|
| P1 | `Navbar.tsx:252-258` | Wordmark link | Convert to `motion.a` with `whileHover`/`whileTap`; remove CSS `hover:opacity-85 transition-opacity` |
| P1 | `Navbar.tsx:273-308` | Desktop nav links | Convert to `motion.a` with `whileHover`/`whileTap`; remove CSS `hover:text` `transition-colors` |
| P1 | `Navbar.tsx:341-352` | "Get in Touch" CTA | Convert arrow nudge to `whileHover`; add `whileTap`; add focus-visible |
| P1 | `ProjectIndex.tsx:130-145` | Featured plate root | Add `whileHover` lift + `whileTap`; replace CSS `hover:border` `duration-200` |
| P1 | `ProjectIndex.tsx:233-260` | Live Demo + Teardown (featured) | Add `whileTap` to link/button; convert icon nudge/rotate to `whileHover` |
| P1 | `ProjectIndex.tsx:577-609` | Category tab buttons | Add `whileTap` spring; unify with `SPRING_PILL` |
| P1 | `ProjectIndex.tsx:625-646` | Stack chip buttons | Replace CSS `active:scale-[0.97]` + hover with `whileHover`/`whileTap` |
| P1 | `ProjectIndex.tsx:650-688` | Clear All + Clear-search buttons | Add `whileTap` + `focus-visible`; remove CSS hover |
| P1 | `ProjectIndex.tsx:749-780` | Archive expand button | Add `whileTap`; convert icon rotate to `whileHover` |
| P1 | `ProjectIndex.tsx:834-855` | Archive ledger row `<li>` | Add `whileTap` (row is `cursor-pointer`); add `focus-visible` handling |
| P1 | `DirectContact.tsx:238-243` | Mailto email link | Add `whileTap`; convert hover to `whileHover` |
| P1 | `DirectContact.tsx:322-417` | Form inputs | `focus-visible:border` present ✅; consider `whileFocus` ring animation (optional) |
| P1 | `DirectContact.tsx:434-459` | Send button | Add `whileTap`; convert icon nudge to `whileHover` |
| P1 | `DirectContact.tsx:547-560` | Back to Top | Already has `whileTap` ✅ — verify focus-visible ring added |
| P1 | `CapabilitiesMatrix.tsx:118-127` | Capability row container | Convert CSS `hover:border` to `whileHover` on `motion.div` (row is `group`) |
| P1 | `CareerLedger.tsx:167-204` | Milestone dot + content card | Add `whileTap` to dot; content card is not focusable — optional |
| P1 | `CareerLedger.tsx:311-323` | Download CV link | Add `whileTap`; convert `group-hover:translate-y` to `whileHover` |
| P1 | `ProjectLogo.tsx:457-479` | ProjectLogoBadge | Add `whileTap` to complement existing `whileHover` |

### P2 — Unify durations & easing onto `lib/motion.ts` tokens

| Priority | File:Line | Fix |
|----------|-----------|-----|
| P2 | `Navbar.tsx:359`, `CapabilitiesMatrix.tsx:136` | Replace `duration: 0.14` / `0.12` with a shared token (e.g. `DURATION.fast` or new `DURATION.tap`) |
| P2 | `ProjectIndex.tsx:806` (0.34) vs `CapabilitiesMatrix.tsx:201` (0.32) | Unify accordion/panel duration to one token |
| P2 | `Navbar.tsx:398` (0.28), `ProjectIndex.tsx:1046` (0.36), `ProjectIndex.tsx:142` (0.48), `CareerLedger.tsx:183/201` (0.42/0.46) | Map entrance/reveal durations to `DURATION` tokens |
| P2 | All `transition-transform duration-150` (CSS default `ease`) arrow-nudge/rotate instances | Replace with Motion `whileHover` using `EASE_OUT` + a tokenized duration, OR standardize CSS `ease-[cubic-bezier(0.23,1,0.32,1)]` to match `EASE_OUT` |
| P2 | `ProjectIndex.tsx:160` | Screenshot uses raw CSS `ease-[cubic-bezier(0.23,1,0.32,1)]` — matches `EASE_OUT` but is a mixed implementation; consider `whileHover` scale via Motion |

### P3 — Reduced-motion hydration flash (awareness)

| Priority | File:Line | Fix |
|----------|-----------|-----|
| P3 | All components using `reduceMotion = hasMounted && Boolean(shouldReduceMotion)` | Consider initializing `shouldReduceMotion` via `useEffect`-free sync read or `useReducedMotion()` without mount gate to avoid full-motion flash before hydration |

---

## Summary

- **`<MotionConfig reducedMotion="user">` is mounted at root** (`MotionProvider.tsx:9`, wrapped in `layout.tsx:154`). ✅
- **Touch (< 1024px) breakage risk:** Multiple interactive elements use **CSS-only `:hover`/`group-hover` with no `whileTap`/`focus-visible` fallback**, so tap feedback is missing and hover can stick on touch. Primary files: `Navbar.tsx`, `ProjectIndex.tsx`, `DirectContact.tsx`, `ThemeToggle.tsx`.
- **Inconsistency:** Durations are raw literals (0.12–0.48s) not drawn from `DURATION` tokens; CSS hover effects use browser-default `ease` while Motion entrances use `EASE_OUT`; CSS `active:`/`group-hover:` and Motion `whileTap`/`whileHover` are mixed for identical interactions.
- **Well-implemented elements (no change needed):** `TeardownDrawer` close button (focus-visible ✅), `CapabilitiesMatrix` accordion trigger (whileTap + focus-visible ✅), `DirectContact` Back to Top (whileTap + SPRING_TACTILE ✅), `CopyEmailButton` (focus-visible ✅), `ProjectLogoBadge` whileHover ✅.

End of audit. No files were modified.