---
description: Run the selective Brainstorm Gate on portfolio changes, audit portfolio-to-resume drift, rebuild ATS-safe PDF/DOCX, and verify public/niloy.pdf before committing or deploying
---

# Portfolio-to-Resume Sync Workflow

## Trigger

Run this workflow automatically whenever any of the following portfolio source files are modified:
- `data/projects.ts`
- `data/portfolio-data.json`
- `components/ledger/CareerLedger.tsx`
- `components/capabilities/CapabilitiesMatrix.tsx`

(Also applies when directly modifying `data/resume-data.json` or `scripts/build-resume.js`.)

## 1. Mandatory Brainstorm Gate (Before Editing `data/resume-data.json` or Rebuilding PDF/DOCX)

Before touching `data/resume-data.json` or rebuilding the PDF/DOCX, score every detected portfolio change against these 4 strict rules:

1. **Hiring Signal:** Does it add a measurable metric (latency, scale, revenue), a production architectural pattern, or a missing core stack skill?
2. **Strict 1-Page & 3-Project Cap:** The resume must stay strictly 1 page with at most 3 flagship projects. To `ADD` anything, explicitly propose what to `REPLACE` or compress.
3. **Zero Noise:** Automatically `IGNORE` UI/CSS tweaks, copy edits, minor bug fixes, non-production experiments, or redundant CRUD apps.
4. **Universal Positioning:** Keep balanced coverage across Frontend (Next.js/React/UX), Backend (NestJS/Node/PostgreSQL/MongoDB), and Systems/DevOps (Docker/CI/Playwright).

## 2. Decision Action

- **If all changes are `IGNORE`:** Do **not** edit resume content. Only add a new featured slug to `acknowledgedFeaturedSlugs` in `data/resume-data.json` if `npm run check:resume` flags drift, then state in 1 line why the resume was left untouched.
- **If any change warrants `ADD` or `REPLACE`:** Stop before editing `data/resume-data.json` or rebuilding artifacts, present a concise markdown table, and wait for explicit user approval:

| Portfolio Change | Verdict (`ADD` / `REPLACE [X]` / `IGNORE`) | Reasoning |
| --- | --- | --- |
| `<change summary>` | `<verdict>` | `<scoring against the 4 rules>` |

- **Upon approval:** Update `data/resume-data.json`, run `npm run sync:resume` and `npm run check:resume`, and confirm `public/niloy.pdf` remains strictly **1 page** with zero escaping bugs (no raw HTML entities, broken punctuation, or malformed LaTeX/text).

## 3. Check for Portfolio Drift & Governance Compliance

```bash
npm run check:resume
```

This read-only audit (`scripts/sync-resume.js --check`) checks:
- Every project in `data/resume-data.json` (`projectSlugs`) exists in `data/portfolio-data.json` with a valid `https://` `liveUrl` and zero excluded slugs (`tithyniloy`, `vt`, `portfolio`).
- Any newly added or featured portfolio projects not yet included or acknowledged in `data/resume-data.json`.
- Factual and governance guardrails (no `Gen Stella`, `Co-Founder`, `tithyniloy`, `niloydiu`, `n8n`, or fabricated graduation dates; verified `github.com/niloykm`, `niloykm.vercel.app`, and `Daffodil International University` `In Progress` status).
- Freshness of `public/niloy.pdf` and `public/resume/Niloy_Kumar_Mohonta_Resume.pdf` against `data/resume-sync-manifest.json`, plus `pdftotext` linear section ordering and `pdfinfo` page count.

## 4. Rebuild Resume PDF, DOCX & Visually Inspect Rendered PDF

If `npm run check:resume` flags stale artifacts or after approved updates to `data/resume-data.json`:

```bash
npm run sync:resume
```

This runs `node scripts/build-resume.js` and immediately re-runs all `--check` assertions.

Then render and inspect the PDF:

```bash
pdftoppm -png -r 150 public/niloy.pdf /tmp/niloy-resume-page
```

Inspect `/tmp/niloy-resume-page-1.png` to verify 1-page Letter fit, clean typography, zero escaping bugs, bold lead-ins, no orphan headings, and no wrapping artifacts.

## 5. Pre-Commit Verification Gate

```bash
npm run check:resume && npx tsc --noEmit && npm run lint && npm run build && npx playwright test
```
