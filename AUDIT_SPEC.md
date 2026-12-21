# Audit Spec — niloykm.vercel.app vs Resume

**Source of truth audited:** `data/resume-data.json`, `data/portfolio-data.json`, `components/PortfolioLogo.tsx`, `components/Hero.tsx`, `components/Navbar.tsx`, `components/ledger/CareerLedger.tsx`, `components/work/TeardownDrawer.tsx`, `components/capabilities/CapabilitiesMatrix.tsx`, `app/globals.css`, `tailwind.config.mjs`, `DESIGN_SPEC.md`, `DESIGN.md`, `MOBILE_MOTION_SPEC.md`, `GEMINI.md`.

No screenshot files exist in the repository; this audit is derived from the rendered component source (which is what `niloykm.vercel.app` serves).

---

## 1. Mobile & Touch Defects

| # | Defect | Location | Severity | Required Fix |
|---|--------|----------|----------|--------------|
| M1 | **Hover-only coordinate telemetry is dead on mobile.** `Hero.tsx:52` guards `pointermove` with `if (event.pointerType === "touch" ... return;` and `Hero.tsx:178` hides the whole `X: 0000 / Y: 0000` strip on mobile via `hidden lg:inline-flex`. The telemetry never renders on touch devices — dead code path occupying DOM on desktop only. | `components/Hero.tsx` | Low | Remove or replace with a touch-appropriate live metric; do not leave dead telemetry in the DOM. |
| M2 | **Theme toggle has no visible affordance on mobile curtain.** `ThemeToggle variant="mobile"` is listed inside the mobile nav curtain (`Navbar.tsx:393`) but no `min-h-[44px]` touch target is verified for it within the curtain list item (`li` at `Navbar.tsx:395` has no explicit min-height). | `components/Navbar.tsx` | Medium | Wrap the mobile theme toggle in `min-h-[44px]` touch target; confirm it renders within the curtain. |
| M3 | **Drawer/overlay body-scroll lock uses `document.body.style.overflow = "hidden"`** without restoring on unmount if the component unmounts while open (no cleanup guard in `TeardownDrawer.tsx` close path beyond the keydown listener). Can leave body scroll permanently locked on mobile after repeated open/close. | `components/work/TeardownDrawer.tsx` | Medium | Add `useEffect` cleanup restoring `document.body.style.overflow` on unmount; test rapid open/close on 390px. |
| M4 | **Sticky header (`h-14` = 56px) + `overflow-y-hidden` on Hero section** (`Hero.tsx:141`) risks content clipping when soft keyboard opens on mobile (iOS Safari). The section is `min-h-[calc(100svh-56px)]` but `overflow-y-hidden` prevents scroll rebound. | `components/Hero.tsx` | Medium | Allow body scroll on mobile; keep `overflow-x-clip` only, or reduce hero min-height on `svh` keyboard resize. |
| M5 | **No viewport-top reveal failsafe on mobile curtain.** `MOBILE_MOTION_SPEC.md:5.1` flags the curtain (`Navbar.tsx:304-341`) as needing a viewport-top failsafe so it never sticks open/closed offscreen on resize/orientation change. | `components/Navbar.tsx` | High | Add `rect.top <= window.innerHeight + 60` failsafe on mount/scroll/resize (mirror `MaskedText.tsx:59-68`). |
| M6 | **Mobile tap targets are compliant (>= 44px)** — audit found `min-h-[44px]`/`w-11 h-11` on all controls (menu button, nav links, drawer close, CTA buttons, filter tabs). No sub-44px mobile controls found. | — | Info | Maintain; no change needed. |
| M7 | **Horizontal overflow not verified at 390px.** `MOBILE_MOTION_SPEC.md` requires `document.documentElement.scrollWidth <= clientWidth` but no runtime guard exists; `InteractiveGridCanvas` is canvas-based and could exceed viewport width on mobile. | `components/hero/InteractiveGridCanvas.tsx` | High | Add overflow clamp test; constrain canvas to `max-w-full` / container bounds on `< 1024px`. |

---

## 2. Resume-to-Site Mismatches

| # | Resume (`resume-data.json`) | Site Rendered | Mismatch / Missing Detail | Severity |
|---|----------------------------|---------------|---------------------------|----------|
| R1 | ScholarPASS: `11/2025 – Present` | `CareerLedger.tsx:29` renders `2025 — PRESENT` | Month granularity lost on site; resume says `11/2025`. | Low |
| R2 | TripBooking.ai: `01/2026 – 08/2026`, role `Frontend Engineer (Contract)` | `CareerLedger.tsx:40-46` renders `2025 — 2026`, role `Frontend Engineer` | (a) Contract label dropped; (b) start date shifted from `01/2026` to `2025`; (c) end date `08/2026` dropped. | High |
| R3 | TutorsPlan: `04/2025 – 08/2025` | `CareerLedger.tsx:49-50` renders `2025` only | Month granularity lost. | Low |
| R4 | Education: `B.Sc. CSE @ Daffodil International University, In Progress, no year` | `CareerLedger.tsx:58+` (truncated) — must render "In Progress" with **no graduation year** | GEMINI.md:8 claims `2022 – 2026`, which contradicts resume-data.json and DESIGN_SPEC.md:53 ("no graduation year"). Site must not invent a graduation year. | High |
| R5 | `$addToSet` appears in resume-data.json:94 (NewCare highlight) and portfolio-data.json:125/130/215 | **Not rendered anywhere in `components/`** (grep: no matches) | The atomic `$addToSet` slot-locking implementation detail is missing from live site teardowns/cards. | Medium |
| R6 | `Recharts` appears in resume-data.json:103 (inventory stack) and portfolio-data.json:172/177/193 | **Not rendered anywhere in `components/`** (grep: no matches) | Recharts operational telemetry implementation detail missing from live site. | Medium |
| R7 | Resume `projectHighlights.newcare.bullets` mentions "live Care Cost Estimator" | Site teardown for NewCare does not surface the Care Cost Estimator as a callout | Missing implementation detail parity. | Low |
| R8 | `workExperience` includes exactly 3 roles (ScholarPASS, TripBooking.ai, TutorsPlan) | `LEDGER_ENTRIES` in `CareerLedger.tsx` has 4 entries including education as entry 04 | Ledger mixes education into the work timeline; resume keeps them separate. | Low |
| R9 | Resume summary claims "Core Web Vitals optimization (cutting LCP from 3.2s to 1.5s)" | Site Hero bottom bar renders `TRIPBOOKING.AI · 3.2s→1.5s LCP` | Consistent — no mismatch. | Info |

**Resume data integrity note:** `$addToSet` and `Recharts` are present in the data layer but absent from the rendered site. They must be surfaced in the NewCare and Niloy Inventory teardowns/cards respectively to close the resume-to-site gap.

---

## 3. Exact Visual/Copy Changes — Bengal Nil on "NIL" inside "NILOY"

**Current state:** `PortfolioLogo.tsx:39-40` renders `NILOY` in `--ink-primary` (all one color) and `.KM` in `--accent` (vermillion #C83E2B light / #FF3B00 dark). No Bengal Nil token exists anywhere in `globals.css`, `tailwind.config.mjs`, or `DESIGN_SPEC.md`.

**Required token additions** (`app/globals.css`):

```css
:root {
  --brand-nil: #0047AB;
}
[data-theme="dark"] {
  --brand-nil: #6EA8FF;
}
```

**Tailwind mapping** (`tailwind.config.mjs` `colors` extend): add
```js
brand: {
  nil: "var(--brand-nil)",
},
```

**Logo change** (`PortfolioLogo.tsx:39-40`): split "NILOY" so only the "NIL" portion uses `--brand-nil`, and the "OY" portion remains `--ink-primary`:

```tsx
<>
  NI<span className="text-[var(--brand-nil)]">L</span>OY
  <span className="text-[var(--accent)]">.KM</span>
</>
```

Equivalently, if keeping a single span: `NI` + `L` in brand-nil + `OY` in ink-primary. The spec: **"NIL" in Bengal Nil (#0047AB light / #6EA8FF dark), "OY" in ink-primary, ".KM" in accent.** Zero gradient, zero glow, zero glassmorphism, zero AI slop — flat solid color only.

**Scope:** Apply to every `PortfolioLogo` usage with `showWordmark` (Navbar wordmark, and any footer/colophon wordmark). Do **not** recolor the SVG mark; only the text wordmark changes.

**Anti-slop enforcement (zero tolerance):**
- No purple/blue mesh gradients, neon glows, floating blur blobs, glassmorphism (`backdrop-blur`), pill-shaped tags, emoji icons, or card lifts.
- `text-[var(--brand-nil)]` only — flat solid fill, no `text-shadow`, no `filter`, no `backdrop-filter`.
- Verify at 390px mobile and 1440px desktop, both light and dark themes.

---

## Acceptance Checklist (verifiable, no app code required)

- [ ] `--brand-nil` token added to `:root` (#0047AB) and `[data-theme="dark"]` (#6EA8FF) in `app/globals.css`
- [ ] `brand.nil` tailwind color mapped in `tailwind.config.mjs`
- [ ] `PortfolioLogo.tsx` renders "NIL" in `--brand-nil`, "OY" in `--ink-primary`, ".KM" in `--accent`
- [ ] TripBooking.ai contract label + `01/2026–08/2026` dates restored on site career ledger
- [ ] No graduation year rendered for Daffodil International University education
- [ ] `$addToSet` slot-locking detail surfaced in NewCare teardown/card
- [ ] `Recharts` operational telemetry detail surfaced in Niloy Inventory teardown/card
- [ ] Dead pointermove coordinate telemetry removed or made touch-visible on mobile
- [ ] Mobile curtain viewport-top failsafe added (no stuck open/closed state)
- [ ] All mobile tap targets remain `>= 44px`
- [ ] Zero horizontal overflow at 390px / 768px / 1440px
- [ ] No emoji, glassmorphism, gradient, or glow introduced anywhere