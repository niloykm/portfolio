# DESIGN_SPEC.md — Niloy Kumar Mohonta Portfolio Redesign

**Target Site:** `https://niloykm.vercel.app/`
**Repository:** `niloydiu/portfolio` (Next.js App Router, TypeScript, Tailwind CSS)
**Aesthetic Direction:** Editorial Light — Swiss-architectural grid discipline paired with warm archival paper surfaces, razor-sharp 1px hairlines, oversized editorial serif display typography, and disciplined monospace technical metadata.

## 1. Color Tokens
- `--bg-paper`: `#F4F3EF` (primary warm archival off-white canvas)
- `--bg-surface`: `#FFFFFF` (elevated teardown drawer, form inputs, active frame mat)
- `--bg-subtle`: `#EAE8E1` (muted tonal band, active row tint, image placeholder mat)
- `--ink-primary`: `#111111` (primary headings, body copy, active nav, strong rules)
- `--ink-secondary`: `#4A4945` (lead paragraphs, teardown copy)
- `--ink-muted`: `#6E6C66` (monospace metadata, indices, timestamps, captions)
- `--border-hairline`: `#D8D5CD` (1px solid architectural grid lines, row rules, frame borders)
- `--border-strong`: `#111111` (section headers, active underlines, strong dividers)
- `--accent`: `#C83E2B` (single sharp Architectural Vermilion accent: live status dot, active index marker, CTA hover, focused input border)
- `--accent-hover`: `#A63020`
- `--scrim`: `rgba(17, 17, 17, 0.36)` (solid matte drawer scrim, zero blur)

## 2. Typography System (`next/font/google`)
- Display: `Instrument Serif` (400 normal & italic) -> `--font-serif`
- Body & UI: `Inter` (400, 500, 600) -> `--font-sans`
- Metadata & Indices: `JetBrains Mono` (400, 500) -> `--font-mono`, enforce `font-variant-numeric: tabular-nums`
- Responsive `clamp()` scale:
  - Hero H1: `clamp(3.25rem, 8.2vw, 7.5rem)`, line-height `0.94`, tracking `-0.03em`
  - Section H2: `clamp(2.25rem, 4.8vw, 4.25rem)`, line-height `1.02`, tracking `-0.025em`
  - Project/Role H3: `clamp(1.5rem, 2.4vw, 2.25rem)`, line-height `1.08`, tracking `-0.015em`
  - Lead: `clamp(1.0625rem, 1.35vw, 1.25rem)`, line-height `1.55`, max `60ch`
  - Body: `clamp(0.9375rem, 1vw, 1rem)`, line-height `1.6`, max `65ch`
  - Mono Labels: `12px`, uppercase, tracking `+0.08em`
- Render all tech stacks as slash-separated monospace strings (`NEXT.JS / TYPESCRIPT / NESTJS / POSTGRESQL`), never pill badges.

## 3. Layout & Asymmetric 12-Column Grid
- Container: `max-w-[1440px] mx-auto`, gutters `px-5 md:px-10 lg:px-14`, 12-column grid with `1px` architectural hairlines, section padding `py-20 md:py-28 lg:py-36`.
- Sticky `56px` top nav (`--bg-paper`, `1px` bottom hairline, zero `backdrop-blur`): `NILOY.KM`, `01 WORK`, `02 LEDGER`, `03 CAPABILITIES`, `04 CONTACT`, live Dhaka GMT+6 clock, `RESUME PDF` (`/niloy.pdf`).
- Hero: Asymmetric 8/4 desktop split separated by a `1px` vertical hairline. Left 8 cols: vermilion status dot, H1, 2-sentence thesis, hairline action bar (`Explore Work`, `Download Resume`, `Copy Email`). Right 4 cols: `4:5` Studio Dossier frame (`/assets/editorial/dossier-relief.webp` or portrait) + mono metadata (`DHAKA, BD · GMT+6`, `SCHOLARPASS`, `B.SC. CSE @ DIU — IN PROGRESS`, `3+ YRS`).
- 01 Shipped Work: 3/9 section header with slash-separated monospace filters (`ALL / PRODUCTION / FULL-STACK / SYSTEMS`). Desktop 7/5 ledger + sticky `16:10` preview stage; mobile inline `16:10` frames.
- 02 Career Ledger: 3/9 split with 1px-ruled rows for ScholarPASS (2025—PRESENT), TripBooking.ai (2025—2026), TutorsPlan (2025), B.Sc. in CSE @ Daffodil International University (`In Progress`, no graduation year).
- 03 Capabilities: 4-column `1px` internal hairline grid (2x2 tablet, 1-col mobile).
- 04 Direct Contact & Colophon: 5/7 split with direct email copy (`niloykumarmohonta@gmail.com`), GitHub/LinkedIn, Resume PDF, and bottom-border-only contact form.

## 4. Portfolio Content & Media Rules
- Uniform `16:10` live screenshots (`aspect-[16/10]`, `object-cover object-top`, `0px` radius, `1px` hairline border) + right-anchored Technical Teardown drawer (`01 Architecture`, `02 Key Engineering Decisions`, `03 Measurable Outcome`, `04 Stack Specification`).
- STRICT EXCLUSIONS: Never list, link, or reference `tithyniloy`, `vt`, `Co-Founder`, or `Gen Stella IT` anywhere in the repo.
- Hide all GitHub/source-code links on project cards, preview frames, and teardown drawers.
- Use only custom Flow assets, live app screenshots, or verified free-license/open-source media (`lucide-react` at `strokeWidth={1.25}`).

## 5. Strict Negative Constraints (Anti-Slop)
- BANNED: bento grids, dark-mode purple/blue radial glows, glassmorphism (`backdrop-blur`), `rounded-2xl` card stacks, drop shadows (`shadow-*`), pill-shaped tech-stack tag clouds, emoji icons, `hover:-translate-y-1` card lifts, "Demo Mode" banners.
