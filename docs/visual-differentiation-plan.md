# Visual Differentiation & Refactor Plan

> Evidence-backed design and engineering audit of all 19 showcased deployments on [niloykm.vercel.app](https://niloykm.vercel.app/), explaining why sibling MVPs converge visually and defining concrete per-domain tokens, layout grammar, and a 2-app contrast pilot.

---

## 1. Root Cause Diagnosis: Why Sibling Apps Look Identical

Inspecting live `1440x900` desktop and `390x844` mobile screenshots across all deployed apps reveals two repeating visual templates:

1. **The Light Cool-Gray Split-Hero Template (`#EEF0F2` / `#F3F4F6` + `#059669` Emerald):**
   - Shared across **NewCare**, **Ndemy**, **HandsOn**, **Niloy MRT**, **RailDesk BD**, **JobCraft ATS**, and **RoleCraft ATS**.
   - Recurring signature: pale neutral canvas (`#EEF0F2`–`#F5F7F6`), crisp 1px slate/zinc borders, nearly identical sans heading weights, and a two-column hero with marketing copy + pills on the left and a rounded utility widget card on the right.
2. **The Dark Obsidian Console Template (`#0B0C0F` + `#10B981` Emerald):**
   - Shared across **NexusOps**, **SynapFlow**, **NoBot**, and **NQR**.
   - Recurring signature: near-black `#0A0C0E`–`#121316` surfaces, `1px` `zinc-800` cards, monospace eyebrow tags, and emerald status dots.

Even when the underlying backend architectures differ drastically (NestJS RBAC vs. TypeORM/PostgreSQL vs. Kahn's DAG runner vs. Web NFC), surface homogenization makes them read like variations of one template.

---

## 2. Per-Domain Visual Identity Anchors & Token Matrix

| Domain Group | Showcased Apps | Visual Archetype | Target Surface & Contrast | Typography & Density | Layout Grammar & Accent Direction |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clinical / Healthcare** | **NewCare** (live); *monodoctor* (local-only, undeployed) | `clinical-trust` | Warm clinical paper (`#F7FAF9` / `#FFFFFF`), generous airy whitespace, zero harsh dark-dashboard chrome | Humanist sans + `tabular-nums` hourly/weekly rate ledger | Left clinical trust credentials + interactive Care Cost worksheet; deep clinical teal (`#0F766E`), never neon |
| **E-Commerce vs. Back-Office ERP** | **ECWearable** vs. **Niloy Inventory** | `editorial-commerce` vs. `enterprise-pipeline` | Storefront: crisp lookbook stone (`#F4F4F2`) + stark obsidian top utility bar. ERP: high-contrast daylight ledger (`#F8FAFC` / `#FFFFFF`) | Storefront: bold condensed uppercase + GSM fabric specs. ERP: compact `tabular-nums` SKUs & BDT figures | Storefront: 2px sharp geometric edges, garment pin lookbook, zero SaaS pills. ERP: 3-pane table + immutable audit stream |
| **EdTech & Civic** | **ScholarPASS**, **ScholarPASS Foundation**, **Ndemy**, **HandsOn** | `edtech-civic` | Clean editorial white / study paper (`#FFFFFF` / `#F7F9F8`), high-readability line height (`1.6`) | Structured syllabus numbering (`01`, `02`), clear cohort/seat progress bars | Guided pathway / interactive quiz & seat-capacity trackers; ScholarPASS violet-blue (`#6D28D9` CTA) vs. HandsOn civic green (`#059669`) |
| **Ops, ATS & Security** | **NexusOps**, **SynapFlow**, **JobCraft ATS**, **RoleCraft ATS**, **NoBot** | `ops-telemetry` & `enterprise-pipeline` | Ops/Graph/Security: low-glare obsidian (`#0B0D10`). ATS: daylight pipeline (`#F4F6F9`) or archival paper (`#F4F3EE`) | Monospace metrics, sparklines, node latencies, and `.tex`/`.md` evidence fields | Dense multi-pane consoles, 3-step pipeline steppers, or full-viewport node canvas; cobalt-blue ATS (`#2563EB`) vs. semantic RAG/ops signals |
| **Consumer, Culinary, Transit & Media** | **What To Cook**, **TripBooking.ai**, **RailDesk BD**, **Niloy MRT**, **Nil's Tech Blog**, **NQR**, **Nflix** | `consumer-utility` | Domain-native warmth: kitchen parchment (`#F5F3EE`), literary newsprint (`#F4F1EA`), coastal travel daylight, or cinema dark (`#000000`) | Editorial serif (`Nil's Tech Blog` / `TripBooking`), oversized transit fares (`৳290`), or bilingual EN/বাংলা toggles | Culinary terracotta (`#EA580C`), cinema crimson (`#E50914`), rail green (`#059669`), and tactile hardware/QR studio stage |

---

## 3. Fast 2-App Contrast Pilot (`ECWearable` vs. `JobCraft ATS`)

Before refactoring every app codebase, apply the contrast rule to two orthogonal products:

| Token / Grammar Axis | `ECWearable` (Technical Apparel Storefront) | `JobCraft ATS` (Structured Hiring / ATS Pipeline) |
| :--- | :--- | :--- |
| **Canvas & Surface** | Warm stone `#F4F4F2` + full-bleed editorial photography | Crisp cool-white `#F8FAFC` / `#FFFFFF` with `1px` `#E2E8F0` dividers |
| **Border Radius** | Sharp `2px`–`4px` (`rounded-sm`) hardware/garment lookbook edges | Functional `6px`–`8px` (`rounded-md`) form controls & step badges |
| **Density & Above-the-Fold** | Minimal copy, 4 fabric spec blocks (`280 GSM`, `DWR 3-Layer`), visual pin stage | 3-step pipeline stepper + inline status banner + split JD/ATS preview |
| **Primary Accent** | Pure monochrome ink `#111111` (zero colored pill clutter) | Cobalt blue `#2563EB` primary CTA + semantic amber readiness callout |
| **Typography Signal** | Uppercase condensed display + technical garment measurements (`IN/CM`, `BDT/USD`) | High-clarity workflow sans + monospace URL/skill extraction tokens |

Once these two products look unmistakably distinct at first glance, replicate the same surface/density/typography separation across **NewCare** (clinical serif/sans + airy spacing), **What To Cook** (warm terracotta + photography-led recipe grid), and **Niloy Inventory** (dense BDT ledger).

---

## 4. Live Deployment Findings & Actionable Backlog

Audited directly against Vercel production deployments (`vercel api /v9/projects`) and headless Playwright captures (`1440x900` & `390x844`):

1. **`ecwearable.vercel.app` — Broken Hero Image via Next.js Image Optimizer (`HTTP 404`):**
   - *Observed:* The underlying Cloudinary asset (`res.cloudinary.com/dg5gwims9/image/upload/.../hero-transit-editorial.webp`) returns `HTTP 200`, but `ecwearable.vercel.app/_next/image?url=...` returns `HTTP 404`, leaving a broken `<img>` alt fallback box in the live hero stage.
   - *Root Cause:* Production Next.js Image Optimization endpoint is rejecting or failing to resolve the remote Cloudinary URL despite `next.config.ts` `remotePatterns`.
   - *Recommended Fix (in `ecwearable` repo):* Verify `images: { unoptimized: true }` or pass direct `f_auto,q_auto` Cloudinary CDN URLs with a custom Cloudinary loader so Vercel's `/_next/image` proxy is bypassed cleanly.
2. **Excluded / Inactive Deployments Kept Out of Showcase:**
   - `tithyniloy` & `vt` — private dedication app (strictly excluded across data, search, API, CLI, and DOM).
   - `ecclothing` — Vercel production deployment currently in `ERROR` state (excluded).
   - `monodoctor` — exists only as a local repository; no active Vercel production deployment (excluded).
   - `mrt-bro` — identical redeploy duplicate of `niloy-mrt` (deduplicated to `niloy-mrt`).
   - `newcarebackend`, `handson-api`, `lms-backend`, `admin`, `newcare-admin`, `server`, `url`, `url-three-sand`, `v0-*`, `kirjaswappi`, `imagegallery` — backend APIs, admin sub-apps, undeployed stubs, or single-screen prototypes (excluded).
