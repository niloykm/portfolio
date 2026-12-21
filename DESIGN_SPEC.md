# DESIGN_SPEC.md — V2 Dual-Theme Editorial Architecture (Niloy Kumar Mohonta)

**Target Site:** `https://niloykm.vercel.app/`
**Aesthetic Direction:** Dual-Theme Swiss Editorial — **Editorial Light** (default) + **Swiss Industrial Dark** (first-class toggle in Navbar, persisted in `localStorage`, zero-flash hydration script in `app/layout.tsx`).

## 1. Dual-Theme Color Tokens (`:root` + `[data-theme="dark"]`)
### Editorial Light (Default)
- `--bg-paper`: `#F6F5F0`
- `--bg-surface`: `#FAF9F7`
- `--bg-subtle`: `#ECEAE3`
- `--ink-primary`: `#111111`
- `--ink-secondary`: `#454440`
- `--ink-muted`: `#5C5A54`
- `--border-hairline`: `#D4D1C8`
- `--border-strong`: `#111111`
- `--brand-nil`: `#0047AB`
- `--accent`: `var(--brand-nil)`
- `--accent-hover`: `#003580`
- `--error`: `#B91C1C`
- `--scrim`: `rgba(17, 17, 17, 0.42)`

### Swiss Industrial Dark (`[data-theme="dark"]`)
- `--bg-paper`: `#0B0C0E`
- `--bg-surface`: `#13161B`
- `--bg-subtle`: `#1B1F26`
- `--ink-primary`: `#F4F3EF`
- `--ink-secondary`: `#C4C1B9`
- `--ink-muted`: `#94918A`
- `--border-hairline`: `#272B33`
- `--border-strong`: `#F4F3EF`
- `--brand-nil`: `#6EA8FF`
- `--accent`: `var(--brand-nil)`
- `--accent-hover`: `#8FBCFF`
- `--error`: `#F87171`
- `--scrim`: `rgba(0, 0, 0, 0.72)`

## 2. Upgraded Typography System (`next/font/google`)
- **Display & Headings (`--font-display`)**: `Space Grotesk` (500, 600, 700) — architectural authority, tight tracking (`-0.035em`), crisp in both Light and Dark modes.
- **Editorial Serif Accent (`--font-serif`)**: `Newsreader` (400 italic) — used selectively for 1–2 italic emphasis words in the Hero/Section statements and pull-quotes.
- **Body (`--font-sans`)**: `Inter` (400, 500, 600).
- **Metadata & Indices (`--font-mono`)**: `JetBrains Mono` (400, 500) with `tabular-nums`.
- **Scale**:
  - Hero Name H1: `clamp(3.25rem, 7.2vw, 6.75rem)`, `Space Grotesk` 700, line-height `0.94`, tracking `-0.04em`.
  - Section H2: `clamp(2rem, 4vw, 3.5rem)`, `Space Grotesk` 600, line-height `1.05`, tracking `-0.03em`.
  - Project/Role H3: `clamp(1.375rem, 2vw, 1.875rem)`, `Space Grotesk` 600, line-height `1.15`, tracking `-0.02em`.
  - Body: `1rem` (`16px`), line-height `1.6`, high contrast (`--ink-secondary`).

## 3. Layout & Section Pacing Fixes
- Tighten vertical section rhythm to `py-14 md:py-20 lg:py-24` (eliminate huge dead whitespace bands).
- **Navbar (`56px`, sticky, solid `--bg-paper`, `1px` bottom hairline)**: `NILOY.KM`, `01 WORK`, `02 LEDGER`, `03 CAPABILITIES`, `04 CONTACT`, live Dhaka GMT+6 clock, crisp **Light/Dark Theme Toggle** (`Sun`/`Moon` hairline icon), and `RESUME PDF`.
- **Hero (Name-First Asymmetric 8/4 Split)**:
  - Left 8 cols: Bengal Nil live status dot + `FULL-STACK SOFTWARE ENGINEER · DHAKA, BD (GMT+6)`, monumental H1 **`Niloy Kumar Mohonta`** (with subtle `Newsreader` italic subtitle: *Shipping production SaaS, RBAC auth engines & high-throughput web systems.*), concise 2-sentence stack/impact thesis (`Next.js`, `TypeScript`, `Node.js/NestJS`, `PostgreSQL`, `MongoDB` — ScholarPASS & TripBooking.ai `3.2s -> 1.5s` LCP), and crisp action bar (`Explore Work`, `Download Resume`, `Copy Email`).
  - Right 4 cols: `4:5` Studio Dossier frame (`/assets/editorial/dossier-relief.webp`) + 1px-ruled mono ledger (`ROLE / SCHOLARPASS`, `EDUCATION / B.SC. CSE @ DIU — IN PROGRESS`, `EXPERIENCE / 3+ YRS`, `LIVE APPS / 19`).
- **01 Shipped Work (Two-Tier Showcase — Zero Empty Void)**:
  - **Tier A — Featured 6 Case Studies** (`ScholarPASS`, `TripBooking.ai`, `NewCare`, `Niloy Inventory`, `NexusOps`, `SynapFlow`): 2-column architectural showcase grid (`grid-cols-1 lg:grid-cols-2`, separated by `1px` hairlines) where each card displays its crisp `16:10` screenshot immediately (`aspect-[16/10]`, `0px` radius, `1px` border), index `01`–`06`, title, domain, 1-line architectural outcome, slash-separated mono stack, and `LIVE DEMO ↗` / `TEARDOWN +` actions.
  - **Tier B — Complete Archive Index (Remaining 13 Verified Apps)**: Clean collapsible toggle (`Show All 13 Archived Deployments +` / `Collapse Archive −`) revealing a dense, 1px-ruled mono ledger table of the remaining verified deployments with index, title, domain, slash-separated stack, and live link — no empty void states, no placeholder cards, no skeleton loaders.
- **02 Career Ledger**: 3/9 split with 1px-ruled rows for ScholarPASS (2025—PRESENT), TripBooking.ai (2025—2026), TutorsPlan (2025), B.Sc. in CSE @ Daffodil International University (`In Progress`, no graduation year).
- **03 Capabilities**: 4-column `1px` internal hairline grid (2x2 tablet, 1-col mobile).
- **04 Direct Contact & Colophon**: 5/7 split with direct email copy (`niloykumarmohonta@gmail.com`), GitHub/LinkedIn, Resume PDF, and bottom-border-only contact form.

## 4. Portfolio Content & Media Rules
- Uniform `16:10` live screenshots (`aspect-[16/10]`, `object-cover object-top`, `0px` radius, `1px` hairline border) + right-anchored Technical Teardown drawer (`01 Architecture`, `02 Key Engineering Decisions`, `03 Measurable Outcome`, `04 Stack Specification`).
- STRICT EXCLUSIONS: Never list, link, or reference `tithyniloy`, `vt`, `Co-Founder`, or `Gen Stella IT` anywhere in the repo.
- Hide all GitHub/source-code links on project cards, preview frames, and teardown drawers.
- Use only custom Flow assets, live app screenshots, or verified free-license/open-source media (`lucide-react` at `strokeWidth={1.25}`).

## 5. Strict Negative Constraints (Anti-Slop)
- BANNED: bento grids, dark-mode purple/blue radial glows, glassmorphism (`backdrop-blur`), `rounded-2xl` card stacks, drop shadows (`shadow-*`), pill-shaped tech-stack tag clouds, emoji icons, `hover:-translate-y-1` card lifts, "Demo Mode" banners, unspecified theme flashes on hydration.
