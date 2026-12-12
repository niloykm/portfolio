#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Portfolio-to-Resume Sync Auditor & Rebuilder
 *
 * Usage:
 *   node scripts/sync-resume.js --check   (read-only drift + ATS/governance audit; default)
 *   node scripts/sync-resume.js --fix     (rebuild PDF/DOCX/manifest via build-resume.js, then verify)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const {
  ROOT_DIR,
  RESUME_DATA_PATH,
  PORTFOLIO_DATA_PATH,
  PRIMARY_PDF_PATH,
  LEGACY_PDF_PATH,
  DOCX_PATH,
  MANIFEST_PATH,
  EXCLUDED_SLUGS,
  FORBIDDEN_PATTERNS,
  selectProjects,
  buildResumeHtml,
  computeSourceHash,
} = require('./build-resume');

const FIX_MODE = process.argv.includes('--fix');

const REQUIRED_ATS_KEYWORDS = [
  'TypeScript',
  'JavaScript',
  'React.js',
  'Next.js',
  'NestJS',
  'Node.js',
  'Express.js',
  'PostgreSQL',
  'MongoDB',
  'Docker',
  'Tailwind CSS',
  'REST',
  'RBAC',
  'JWT',
  'Core Web Vitals',
  'WCAG AA',
];

const CANONICAL_HEADINGS = [
  'SUMMARY',
  'TECHNICAL SKILLS',
  'EXPERIENCE',
  'PROJECTS',
  'EDUCATION',
];

function commandExists(cmd) {
  try {
    execFileSync('which', [cmd], { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function runChecks() {
  const passes = [];
  const warnings = [];
  const failures = [];

  const pass = (msg) => passes.push(msg);
  const warn = (msg) => warnings.push(msg);
  const fail = (msg) => failures.push(msg);

  if (!fs.existsSync(RESUME_DATA_PATH)) {
    fail(`Missing ${RESUME_DATA_PATH}`);
    return { passes, warnings, failures };
  }
  if (!fs.existsSync(PORTFOLIO_DATA_PATH)) {
    fail(`Missing ${PORTFOLIO_DATA_PATH}`);
    return { passes, warnings, failures };
  }

  const resumeData = JSON.parse(fs.readFileSync(RESUME_DATA_PATH, 'utf8'));
  const portfolioData = JSON.parse(fs.readFileSync(PORTFOLIO_DATA_PATH, 'utf8'));
  const workData = Array.isArray(portfolioData.workData) ? portfolioData.workData : [];

  // 1. Portfolio <-> Resume Project Alignment
  let selectedProjects = [];
  try {
    selectedProjects = selectProjects(resumeData, portfolioData);
    pass(`Selected ${selectedProjects.length} resume projects resolved cleanly against data/portfolio-data.json.`);
  } catch (err) {
    fail(`Project resolution failed: ${err.message}`);
  }

  for (const proj of selectedProjects) {
    const liveUrl = proj.liveUrl || proj.url || '';
    if (!/^https:\/\/.+/.test(liveUrl)) {
      fail(`Selected project "${proj.slug || proj.id}" has invalid liveUrl "${liveUrl}".`);
    }
  }

  const selectedSlugSet = new Set(
    (resumeData.projectSlugs || []).map((s) => String(s || '').toLowerCase())
  );
  const acknowledgedSet = new Set(
    (resumeData.acknowledgedFeaturedSlugs || []).map((s) => String(s || '').toLowerCase())
  );

  const unacknowledgedFeatured = workData
    .filter((p) => p.featured)
    .map((p) => (p.slug || p.id || '').toLowerCase())
    .filter((slug) => slug && !EXCLUDED_SLUGS.has(slug) && !selectedSlugSet.has(slug) && !acknowledgedSet.has(slug));

  if (unacknowledgedFeatured.length > 0) {
    warn(
      `Featured portfolio projects not yet included or acknowledged in resume-data.json: ${unacknowledgedFeatured.join(', ')}`
    );
  } else {
    pass('All featured portfolio projects are either showcased in Projects or acknowledged.');
  }

  // Diff portfolio slugs against manifest if present
  const currentPortfolioSlugs = workData
    .map((p) => (p.slug || p.id || '').toLowerCase())
    .filter(Boolean);

  let manifest = null;
  if (fs.existsSync(MANIFEST_PATH)) {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    const prevSlugs = new Set((manifest.portfolioSlugs || []).map((s) => s.toLowerCase()));
    const currSet = new Set(currentPortfolioSlugs);
    const added = currentPortfolioSlugs.filter((s) => !prevSlugs.has(s));
    const removed = [...prevSlugs].filter((s) => !currSet.has(s));
    if (added.length > 0) {
      warn(`New portfolio project(s) added since last resume build: ${added.join(', ')}`);
    }
    if (removed.length > 0) {
      warn(`Portfolio project(s) removed since last resume build: ${removed.join(', ')}`);
    }
    if (added.length === 0 && removed.length === 0) {
      pass(`Portfolio catalog slug list matches last resume build (${currentPortfolioSlugs.length} projects).`);
    }
  } else {
    fail(`Missing sync manifest: ${path.relative(ROOT_DIR, MANIFEST_PATH)}. Run "npm run sync:resume".`);
  }

  // Keyword coverage check in resume-data.json
  const resumeTextBlob = JSON.stringify(resumeData);
  const missingKeywords = REQUIRED_ATS_KEYWORDS.filter(
    (kw) => !new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(resumeTextBlob)
  );
  if (missingKeywords.length > 0) {
    fail(`Missing required ATS keywords in resume-data.json: ${missingKeywords.join(', ')}`);
  } else {
    pass(`All ${REQUIRED_ATS_KEYWORDS.length} target engineering ATS keywords verified in resume-data.json.`);
  }

  // 2. HTML Render + Governance & Factual Guardrails
  let html = '';
  try {
    html = buildResumeHtml(resumeData, selectedProjects);
    pass('Rendered ATS-safe HTML cleanly without forbidden patterns.');
  } catch (err) {
    fail(`HTML build check failed: ${err.message}`);
  }

  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(resumeTextBlob)) {
      fail(`Forbidden pattern ${pattern} matched in data/resume-data.json.`);
    }
  }

  const eduBlob = JSON.stringify(resumeData.education || []);
  if (!/Daffodil International University/i.test(eduBlob) || !/In Progress/i.test(eduBlob)) {
    fail('Education must list Daffodil International University with "In Progress" status.');
  } else if (/graduated\s+20\d{2}|class\s+of\s+20\d{2}|2022\s*[-–]\s*2026/i.test(eduBlob)) {
    fail('Education contains a fabricated or disallowed graduation timeframe.');
  } else {
    pass('Education entry verified factual (Daffodil International University, In Progress).');
  }

  // 3. Binary, Freshness & PDF Extraction Checks
  if (!fs.existsSync(LEGACY_PDF_PATH)) {
    fail(`Missing ${path.relative(ROOT_DIR, LEGACY_PDF_PATH)}.`);
  }
  if (!fs.existsSync(PRIMARY_PDF_PATH)) {
    fail(`Missing ${path.relative(ROOT_DIR, PRIMARY_PDF_PATH)}.`);
  }
  if (!fs.existsSync(DOCX_PATH)) {
    warn(`Missing DOCX artifact ${path.relative(ROOT_DIR, DOCX_PATH)}.`);
  }

  if (fs.existsSync(LEGACY_PDF_PATH) && fs.existsSync(PRIMARY_PDF_PATH)) {
    const legacyBuf = fs.readFileSync(LEGACY_PDF_PATH);
    const primaryBuf = fs.readFileSync(PRIMARY_PDF_PATH);
    if (!legacyBuf.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
      fail('public/niloy.pdf does not start with valid %PDF- header.');
    } else if (!legacyBuf.equals(primaryBuf)) {
      fail('public/niloy.pdf and public/resume/Niloy_Kumar_Mohonta_Resume.pdf differ in bytes.');
    } else {
      pass('public/niloy.pdf and public/resume/Niloy_Kumar_Mohonta_Resume.pdf are valid and byte-identical.');
    }

    const expectedHash = computeSourceHash(resumeData, portfolioData);
    const actualPdfSha = sha256File(LEGACY_PDF_PATH);
    if (manifest) {
      if (manifest.sourceHash !== expectedHash) {
        fail('Resume source/portfolio data changed since last PDF build (sourceHash mismatch). Run "npm run sync:resume".');
      } else if (manifest.pdfSha256 !== actualPdfSha) {
        fail('public/niloy.pdf checksum does not match data/resume-sync-manifest.json. Run "npm run sync:resume".');
      } else {
        pass('Resume PDF is strictly up-to-date with resume-data.json, portfolio-data.json, and build-resume.js.');
      }
    }
  }

  // 4. Text extraction & Page count checks via poppler CLI tools
  if (fs.existsSync(LEGACY_PDF_PATH) && commandExists('pdftotext')) {
    const extracted = execFileSync('pdftotext', [LEGACY_PDF_PATH, '-'], { encoding: 'utf8' });
    const normalizedLen = extracted.replace(/\s+/g, ' ').trim().length;
    if (normalizedLen < 1500) {
      fail(`Extracted PDF text too short (${normalizedLen} chars); PDF may not have selectable text.`);
    } else {
      pass(`Extracted ${normalizedLen} chars of selectable text from public/niloy.pdf.`);
    }

    if (extracted.includes('\uFFFD')) {
      fail('Extracted PDF text contains replacement characters (U+FFFD).');
    }

    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.test(extracted)) {
        fail(`Forbidden pattern ${pattern} matched in extracted PDF text.`);
      }
    }

    const requiredIdentityTokens = [
      'github.com/niloykm',
      'niloykm.vercel.app',
      'linkedin.com/in/niloykumarmohonta000',
      'niloykumarmohonta@gmail.com',
    ];
    for (const token of requiredIdentityTokens) {
      if (!extracted.includes(token) || !html.includes(token)) {
        fail(`Missing required identity token "${token}" in PDF text or HTML.`);
      }
    }
    pass('All verified identity URLs (niloykm.vercel.app, github.com/niloykm, LinkedIn, email) extracted cleanly.');

    const upper = extracted.toUpperCase();
    let prevIdx = -1;
    let orderValid = true;
    for (const heading of CANONICAL_HEADINGS) {
      const idx = upper.indexOf(heading, prevIdx + 1);
      if (idx === -1 || idx <= prevIdx) {
        fail(`ATS heading "${heading}" missing or out of linear reading order in extracted PDF text.`);
        orderValid = false;
        break;
      }
      prevIdx = idx;
    }
    if (orderValid) {
      pass(`Canonical ATS section order verified (${CANONICAL_HEADINGS.join(' -> ')}).`);
    }
  } else {
    warn('pdftotext not available; skipped live PDF text extraction check.');
  }

  if (fs.existsSync(LEGACY_PDF_PATH) && commandExists('pdfinfo')) {
    const info = execFileSync('pdfinfo', [LEGACY_PDF_PATH], { encoding: 'utf8' });
    const pagesMatch = info.match(/Pages:\s+(\d+)/);
    const pageCount = pagesMatch ? Number(pagesMatch[1]) : 0;
    if (pageCount === 1) {
      pass('PDF page count verified: 1 page (Letter).');
    } else if (pageCount === 2) {
      warn('PDF page count is 2 pages; verify whether 1-page density was intended.');
    } else {
      fail(`Unexpected PDF page count: ${pageCount}.`);
    }
  }

  return { passes, warnings, failures };
}

function main() {
  if (FIX_MODE) {
    console.log('Rebuilding resume PDF, DOCX, and sync manifest...');
    execFileSync(process.execPath, [path.join(__dirname, 'build-resume.js')], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
    console.log('');
  }

  const { passes, warnings, failures } = runChecks();

  for (const msg of passes) console.log(`[PASS] ${msg}`);
  for (const msg of warnings) console.warn(`[WARN] ${msg}`);
  for (const msg of failures) console.error(`[FAIL] ${msg}`);

  console.log(
    `\nResume sync audit summary: ${passes.length} passed, ${warnings.length} warnings, ${failures.length} failed.`
  );

  if (failures.length > 0) {
    process.exit(1);
  }
}

main();
