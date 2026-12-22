---
name: niloykm-portfolio
version: "2.1.0"
surfaceMode: Experience
themeDefault: dark
logoAction: KEEP
rotation:
  macrostructure: "M2+M7"
  nav: N2
  hero: H1
  button: B6
  footer: Ft5
  iconLibrary: "lucide-react + bespoke project SVGs"
fonts:
  display: "Space Grotesk"
  sans: "Manrope"
  mono: "JetBrains Mono"
colors:
  dark:
    canvas: "oklch(0.135 0.009 258)"
    raised: "oklch(0.182 0.011 258)"
    elevated: "oklch(0.232 0.013 258)"
    borderHairline: "oklch(0.315 0.012 258)"
    borderInput: "oklch(0.48 0.014 258)"
    borderStrong: "oklch(0.88 0.006 250)"
    inkPrimary: "oklch(0.96 0.004 250)"
    inkSecondary: "oklch(0.82 0.008 250)"
    inkMuted: "oklch(0.71 0.010 250)"
    accent: "oklch(0.67 0.145 254)"
    accentHover: "oklch(0.75 0.135 254)"
    statusLive: "oklch(0.74 0.15 158)"
    error: "oklch(0.70 0.18 22)"
  light:
    canvas: "oklch(0.972 0.005 85)"
    raised: "oklch(0.994 0.002 85)"
    elevated: "oklch(0.942 0.006 85)"
    borderHairline: "oklch(0.845 0.008 85)"
    borderInput: "oklch(0.56 0.010 250)"
    borderStrong: "oklch(0.18 0.006 250)"
    inkPrimary: "oklch(0.16 0.006 250)"
    inkSecondary: "oklch(0.34 0.010 250)"
    inkMuted: "oklch(0.43 0.010 250)"
    accent: "oklch(0.41 0.155 260)"
    accentHover: "oklch(0.34 0.150 260)"
    statusLive: "oklch(0.50 0.14 158)"
    error: "oklch(0.49 0.19 25)"
---

## Overview

**Design Read (`web-craft-director` v2.1.0):**
- **Mode & Audience:** `Experience` showcase for engineering hiring managers, tech leads, and technical founders evaluating production full-stack delivery.
- **Subject World & Materiality:** Precision darkroom drafting studio — machined obsidian aluminum tiers (`canvas`, `raised`, `elevated`), crisp `1px` top-edge specular highlights, calibrated Bengal Nil drafting ink derived from the `NILOY` monogram, and real live-captured `16:10` software plates.
- **Anti-Reference (Kill List):** Rejects flat single-tone dark voids, purple/indigo neon blobs, fake macOS traffic-light dots or browser chrome, hover-only hidden screenshots, thin italic hero leads, faint underline-only inputs, and generic 3-column feature grids.
- **Logo Status:** `LOGO_REPLACE: NO` — Preserve the existing custom `NILOY.KM` geometric N-pillar SVG monogram (`components/PortfolioLogo.tsx`) and adaptive `app/icon.svg` untouched.

**Rotation IDs:** `M2+M7` (Split Diptych + Catalogue & Filter Shelf) · `N2` (Hairline masthead with Dhaka GMT+6 telemetry) · `H1` (Left display lockup + right interactive live showcase stack) · `B6` (Atmospheric Optical-Border Controls) · `Ft5` (Minimal colophon + scroll-top action) · `lucide-react` + genuine sibling-repo project SVG marks.

## Colors

All colors use CSS custom properties in OKLCH across Dark Obsidian (default) and Editorial Light themes, mapped into Tailwind CSS v3 (`tailwind.config.mjs`).

### 3-Tier Dark Obsidian Surface Ladder (Default)
- **`--bg-canvas` (`--bg-paper`):** `oklch(0.135 0.009 258)` — primary page stage.
- **`--bg-raised` (`--bg-surface`):** `oklch(0.182 0.011 258)` — project showcase plates, career milestone cards, input fields, teardown drawer, command palette.
- **`--bg-elevated` (`--bg-subtle`):** `oklch(0.232 0.013 258)` — project logo containers, stack chips, active nav/filter highlights.
- **Primary Brand Accent (`--nil-primary` / `--accent`):** Bengal Nil `oklch(0.67 0.145 254)`, hover `oklch(0.75 0.135 254)`, derived directly from the `NILOY` monogram.
- **Contrast Guarantee:** Primary ink (`oklch(0.96)`) > 15:1, secondary ink (`oklch(0.82)`) > 10:1, muted metadata (`oklch(0.71)`) > 5.5:1 across all three tiers. Input borders (`oklch(0.48)`) >= 3:1 against `--bg-raised`.

### Light Theme Parity
- **`--bg-canvas` (`--bg-paper`):** `oklch(0.972 0.005 85)`
- **`--bg-raised` (`--bg-surface`):** `oklch(0.994 0.002 85)`
- **`--bg-elevated` (`--bg-subtle`):** `oklch(0.942 0.006 85)`
- **Primary Brand Accent (`--nil-primary` / `--accent`):** Bengal Nil `oklch(0.41 0.155 260)`, hover `oklch(0.34 0.150 260)`.

## Typography

Strict 3-family system loaded via `next/font/google` with `display: "swap"` (zero italic headings or thin italic hero leads):
- **Display (`--font-display`):** `Space Grotesk` (500, 600, 700) — tight tracking (`-0.035em` to `-0.04em`), balanced display wrapping (`text-wrap: balance`).
  - Hero H1: `clamp(2.5rem, 6.2vw, 5.25rem)`, `leading-[0.94]`
  - Section H2: `clamp(2rem, 3.8vw, 3.25rem)`, `leading-[1.04]`
  - Contact Finale H2: `clamp(2rem, 5.2vw, 4.5rem)`, `leading-[1.02] md:leading-[0.98]`
- **Body / UI (`--font-sans`):** `Manrope` (400, 500, 600, 700) — upright, high-legibility prose (`14.5px–17px`, `leading-[1.58]`, `55–65ch` measure).
- **Mono / Telemetry (`--font-mono`):** `JetBrains Mono` (400, 500) with `tabular-nums` for section indices, dates, stack badges, live clocks, and metrics.

## Layout

- **Max container:** `1440px`, horizontal padding `px-5 md:px-10 lg:px-14`.
- **Hero (`H1` Split):** 12-column grid (`lg:col-span-7` display lockup + `lg:col-span-5` interactive auto-cycling / hover-pausable featured project plate stack).
- **Sections 01–03 (`M2` Sticky Architectural Rail):** 12-column split where `lg:col-span-3` hosts a sticky `SectionRail` with active scroll-progress spine and jump navigation, while `lg:col-span-9` carries the visual-first project plates (`#work`), career ledger (`#about`), and capabilities accordion (`#services`).
- **Mobile-first hard floor:** Zero horizontal overflow across `320px`, `375px`, `390px`, `414px`, `768px`, and `1440px`; `overflow-x: clip`; `min-w-0` grid children; `44×44px` minimum touch targets.

## Elevation & Depth

Depth is expressed through the **3-tier tonal surface ladder** plus crisp **1px optical borders** (`--border-hairline`) and **top-edge specular highlights** (`inset 0 1px 0 var(--specular-top)`), never soft drop-shadow bloat or neon glows. Floating overlays (sticky frosted navbar, teardown drawer) use restrained `backdrop-blur-md` and matte scrims.

## Shapes

Concentric border radii across nested frames (`outer = inner + padding`):
- Showcase plates, career cards, and contact panels: `rounded-xl` (`12px`).
- Embedded `16:10` screenshot frames inside padded plates (`p-2` / `p-3`): `rounded-lg` (`8px`).
- Project logo containers (`28–36px`): `rounded-lg` (`8px`) hairline frames.
- Filter pills, stack badges, and form buttons: `rounded-md` (`6px`) / `rounded-lg` (`8px`).

## Components

- **Brand Logo (`PortfolioLogo.tsx`):** Preserved geometric N-pillar monogram + `NILOY.KM` wordmark (`LOGO_REPLACE: NO`).
- **Project Logo Badges (`ProjectLogo.tsx`):** Genuine sibling-repo SVG marks for 16 repositories and restrained monochrome geometric monograms for external company platforms (`ScholarPASS`, `ScholarPASS Foundation`, `TripBooking.ai`), housed in `28–36px` hairline containers with spring lift and border illumination on hover.
- **`B6` Optical-Border Controls & `CopyEmailButton`:** Specular top-edge border, `active:scale-[0.97]`, directional arrow nudge (`translateX(3px)`), `2px`-blur morph on `Copy Email -> Copied ✓`.
- **Visual-First Project Plates (`ProjectIndex.tsx`):** Always-visible `16:10` live screenshots (`1280×800` WebP, explicit `width`/`height` for `CLS === 0`), animated `layoutId` filter pills, `Live Demo` + `Teardown` actions only (zero GitHub source links).
- **Teardown Drawer (`TeardownDrawer.tsx`):** Spring-eased slide-over sheet (`bottom-sheet` on mobile, `side-sheet` on desktop) with project logo, `16:10` screenshot, 4 structured architecture sections, focus trap, `Escape` close, and scroll-lock cleanup.
- **Filled Contact Inputs (`DirectContact.tsx`):** `--bg-raised` filled fields with `>= 3:1` `--border-input` boundary, `46px+` height, and explicit `:focus-visible` ring.

## Do's and Don'ts

- **Do** keep `tithyniloy`, `vt`, `Gen Stella IT`, and any `"Co-Founder"` title completely excluded from code, data, and UI.
- **Do** keep `B.Sc. in CSE` at `Daffodil International University (DIU)` listed strictly as `In Progress` with no graduation year.
- **Do** capture real production screenshots (`2026-12-22`, `1280×800` WebP `< 150KB`) with explicit dimensions.
- **Do** keep public GitHub source links hidden on project cards, showcase plates, archive rows, and teardown drawers.
- **Don't** overwrite `components/PortfolioLogo.tsx` or `app/icon.svg`.
- **Don't** draw fake macOS traffic-light dots, browser address bars, or phone bezels around screenshots.
- **Don't** introduce purple/indigo gradients, neon glows, emojis as UI icons, or italic hero subtitles.
