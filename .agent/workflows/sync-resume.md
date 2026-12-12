---
description: Audit portfolio-to-resume drift, rebuild ATS-safe PDF/DOCX, and verify public/niloy.pdf before committing or deploying
---

# Portfolio-to-Resume Sync Workflow

Use this workflow whenever `data/portfolio-data.json`, `data/resume-data.json`, or `scripts/build-resume.js` changes.

## 1. Check for Portfolio Drift & Governance Compliance
```bash
npm run check:resume
```
This read-only audit (`scripts/sync-resume.js --check`) checks:
- Every project in `data/resume-data.json` (`projectSlugs`) exists in `data/portfolio-data.json` with a valid `https://` `liveUrl` and zero excluded slugs (`tithyniloy`, `vt`, `portfolio`).
- Any newly added or featured portfolio projects not yet included or acknowledged in `data/resume-data.json`.
- Factual and governance guardrails (no `Gen Stella`, `Co-Founder`, `tithyniloy`, `niloydiu`, `n8n`, or fabricated graduation dates; verified `github.com/niloykm`, `niloykm.vercel.app`, and `Daffodil International University` `In Progress` status).
- Freshness of `public/niloy.pdf` and `public/resume/Niloy_Kumar_Mohonta_Resume.pdf` against `data/resume-sync-manifest.json`, plus `pdftotext` linear section ordering and `pdfinfo` page count.

## 2. Rebuild Resume PDF, DOCX & Sync Manifest
If `npm run check:resume` flags stale artifacts or after updating `data/resume-data.json`:
```bash
npm run sync:resume
```
This runs `node scripts/build-resume.js` and immediately re-runs all `--check` assertions.

## 3. Visually Inspect the Rendered PDF
```bash
pdftoppm -png -r 150 public/niloy.pdf /tmp/niloy-resume-page
```
Inspect `/tmp/niloy-resume-page-1.png` to verify 1-page Letter fit, clean typography, bold lead-ins, no orphan headings, and no wrapping artifacts.

## 4. Pre-Commit Verification Gate
```bash
npm run check:resume && npx tsc --noEmit && npm run lint && npm run build && npx playwright test
```
