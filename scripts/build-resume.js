#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Generates an ATS-safe, single-column, reverse-chronological resume PDF
 * (and optional .docx) from data/resume-data.json and data/portfolio-data.json.
 *
 * Output targets:
 *   - public/resume/Niloy_Kumar_Mohonta_Resume.pdf
 *   - public/niloy.pdf
 *   - public/resume/Niloy_Kumar_Mohonta_Resume.docx
 *   - data/resume-sync-manifest.json
 *
 * Pass --skip-if-no-browser for CI/Vercel build environments where Playwright
 * Chromium is unavailable; committed PDFs remain intact.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { resolveChromiumExecutable } = require('./resolve-chromium');

const ROOT_DIR = path.join(__dirname, '..');
const RESUME_DATA_PATH = path.join(ROOT_DIR, 'data', 'resume-data.json');
const PORTFOLIO_DATA_PATH = path.join(ROOT_DIR, 'data', 'portfolio-data.json');
const RESUME_DIR = path.join(ROOT_DIR, 'public', 'resume');
const PRIMARY_PDF_PATH = path.join(RESUME_DIR, 'Niloy_Kumar_Mohonta_Resume.pdf');
const LEGACY_PDF_PATH = path.join(ROOT_DIR, 'public', 'niloy.pdf');
const DOCX_PATH = path.join(RESUME_DIR, 'Niloy_Kumar_Mohonta_Resume.docx');
const MANIFEST_PATH = path.join(ROOT_DIR, 'data', 'resume-sync-manifest.json');

const SKIP_IF_NO_BROWSER = process.argv.includes('--skip-if-no-browser');

const EXCLUDED_SLUGS = new Set(['tithyniloy', 'vt', 'portfolio']);

const FORBIDDEN_PATTERNS = [
  /gen\s*stella/i,
  /co-?founder/i,
  /tithyniloy/i,
  /niloydiu/i,
  /\bn8n\b/i,
  /https?:\/\/[^/\s]*\bvt\b/i,
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatBulletHtml(text) {
  const raw = String(text || '').trim();
  const match = raw.match(/^([^:]{2,42}:)\s+(.*)$/);
  if (match) {
    return `<strong>${escapeHtml(match[1])}</strong> ${escapeHtml(match[2])}`;
  }
  return escapeHtml(raw);
}

function assertCleanContent(text) {
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(`Forbidden content matched pattern ${pattern} while building resume.`);
    }
  }
}

function selectProjects(resumeData, portfolioData) {
  const workData = Array.isArray(portfolioData.workData) ? portfolioData.workData : [];
  const bySlug = new Map();

  for (const p of workData) {
    const slug = (p.slug || p.id || '').toLowerCase();
    if (!slug || EXCLUDED_SLUGS.has(slug)) continue;
    bySlug.set(slug, p);
  }

  const selected = [];
  for (const slug of resumeData.projectSlugs || []) {
    const key = String(slug || '').toLowerCase();
    if (EXCLUDED_SLUGS.has(key)) {
      throw new Error(`Excluded project slug "${slug}" referenced in data/resume-data.json.`);
    }
    const proj = bySlug.get(key);
    if (!proj) {
      throw new Error(
        `Project slug "${slug}" in data/resume-data.json was not found in data/portfolio-data.json.`
      );
    }
    const override = (resumeData.projectHighlights && resumeData.projectHighlights[key]) || null;
    const stack =
      override && Array.isArray(override.stack) && override.stack.length > 0
        ? override.stack
        : (proj.techStack || []).slice(0, 5);
    const bullets =
      override && Array.isArray(override.bullets) && override.bullets.length > 0
        ? override.bullets
        : [
            (proj.architectureHighlights && proj.architectureHighlights[0]) ||
              proj.tagline ||
              proj.description,
          ];
    selected.push({
      ...proj,
      resolvedStack: stack,
      resolvedBullets: bullets,
    });
  }

  return selected;
}

function computeSourceHash(resumeData, portfolioData) {
  const projects = selectProjects(resumeData, portfolioData);
  const builderSource = fs.readFileSync(__filename, 'utf8');
  const canonicalPayload = {
    resumeData,
    selectedProjects: projects.map((p) => ({
      slug: p.slug || p.id,
      title: p.title,
      liveUrl: p.liveUrl || p.url || '',
      resolvedStack: p.resolvedStack,
      resolvedBullets: p.resolvedBullets,
    })),
    portfolioSlugs: (portfolioData.workData || []).map((p) => ({
      slug: p.slug || p.id,
      featured: Boolean(p.featured),
      liveUrl: p.liveUrl || p.url || '',
    })),
    builderHash: crypto.createHash('sha256').update(builderSource).digest('hex'),
  };

  return crypto
    .createHash('sha256')
    .update(JSON.stringify(canonicalPayload))
    .digest('hex');
}

function buildResumeHtml(resumeData, projects) {
  const { contact, summary, technicalSkills, workExperience, education } = resumeData;

  const skillsHtml = technicalSkills
    .map(
      (group) =>
        `<p class="skill-line"><strong>${escapeHtml(group.category)}:</strong> ${escapeHtml(group.items)}</p>`
    )
    .join('\n      ');

  const experienceHtml = workExperience
    .map((job) => {
      const bullets = (job.bullets || [])
        .map((b) => `<li>${formatBulletHtml(b)}</li>`)
        .join('\n          ');
      return `
      <div class="entry">
        <div class="entry-header">
          <p class="entry-title"><strong>${escapeHtml(job.role)}</strong> — ${escapeHtml(job.company)} <span class="entry-meta">(${escapeHtml(job.location)})</span></p>
          <span class="entry-right">${escapeHtml(job.startDate)} – ${escapeHtml(job.endDate)}</span>
        </div>
        <ul>
          ${bullets}
        </ul>
      </div>`;
    })
    .join('\n');

  const projectsHtml = projects
    .map((proj) => {
      const liveUrl = proj.liveUrl || proj.url || '';
      const cleanDomain = liveUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      const stack = (proj.resolvedStack || proj.techStack || []).slice(0, 6).join(', ');
      const bullets = (proj.resolvedBullets || [])
        .map((b) => `<li>${formatBulletHtml(b)}</li>`)
        .join('\n          ');
      return `
      <div class="entry">
        <div class="entry-header">
          <p class="entry-title"><strong>${escapeHtml(proj.title)}</strong>${cleanDomain ? ` <span class="entry-meta">(<a href="${escapeHtml(liveUrl)}">${escapeHtml(cleanDomain)}</a>)</span>` : ''}</p>
          <span class="entry-right entry-stack">${escapeHtml(stack)}</span>
        </div>
        <ul>
          ${bullets}
        </ul>
      </div>`;
    })
    .join('\n');

  const educationHtml = education
    .map((edu) => {
      const details = (edu.details || [])
        .map((d) => `<li>${formatBulletHtml(d)}</li>`)
        .join('\n          ');
      return `
      <div class="entry">
        <div class="entry-header">
          <p class="entry-title"><strong>${escapeHtml(edu.degree)}</strong> — ${escapeHtml(edu.institution)} <span class="entry-meta">(${escapeHtml(edu.location)})</span></p>
          <span class="entry-right">${escapeHtml(edu.status)}</span>
        </div>
        ${details ? `<ul>\n          ${details}\n        </ul>` : ''}
      </div>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(contact.name)} - Resume</title>
  <style>
    @page {
      size: letter;
      margin: 0.4in 0.46in;
    }
    * {
      box-sizing: border-box;
    }
    body {
      font-family: 'Open Sans', 'Carlito', 'Liberation Sans', Arial, Helvetica, sans-serif;
      font-size: 9pt;
      line-height: 1.23;
      color: #111827;
      background: #ffffff;
      margin: 0;
      padding: 0;
      font-variant-ligatures: none;
      font-feature-settings: "liga" 0, "clig" 0, "tnum" 1;
      font-variant-numeric: tabular-nums;
    }
    header {
      margin: 0 0 4.5pt 0;
    }
    .name-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12pt;
      margin: 0 0 1.5pt 0;
    }
    h1 {
      font-size: 16pt;
      font-weight: 700;
      margin: 0;
      color: #09090B;
      letter-spacing: -0.02em;
      line-height: 1.08;
    }
    .role-subtitle {
      font-size: 9.5pt;
      font-weight: 600;
      color: #374151;
      margin: 0;
      white-space: nowrap;
    }
    .contact-line {
      font-size: 8.6pt;
      line-height: 1.26;
      color: #374151;
      margin: 0;
    }
    .contact-line a {
      color: #111827;
      text-decoration: none;
    }
    h2 {
      font-size: 9.2pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #09090B;
      border-bottom: 0.9pt solid #1F2937;
      padding-bottom: 1.2pt;
      margin: 5pt 0 2.5pt 0;
      break-after: avoid;
      page-break-after: avoid;
    }
    p {
      margin: 0 0 2pt 0;
    }
    .summary-text {
      color: #1F2937;
      margin: 0 0 1.5pt 0;
    }
    .skill-line {
      margin: 0 0 1.4pt 0;
      color: #1F2937;
    }
    .skill-line strong {
      color: #09090B;
    }
    .entry {
      margin: 0 0 3.2pt 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .entry:last-child {
      margin-bottom: 0;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10pt;
      margin: 0 0 1pt 0;
    }
    .entry-title {
      margin: 0;
      color: #111827;
    }
    .entry-title strong {
      color: #09090B;
    }
    .entry-title a {
      color: #1F2937;
      text-decoration: none;
    }
    .entry-meta {
      color: #4B5563;
      font-weight: 400;
    }
    .entry-right {
      font-size: 8.4pt;
      color: #374151;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .entry-stack {
      color: #4B5563;
    }
    ul {
      margin: 0 0 0 12.5pt;
      padding: 0;
    }
    li {
      margin: 0 0 1pt 0;
      color: #1F2937;
    }
    li:last-child {
      margin-bottom: 0;
    }
    li strong {
      color: #09090B;
    }
  </style>
</head>
<body>
  <main>
    <header>
      <div class="name-row">
        <h1>${escapeHtml(contact.name)}</h1>
        <p class="role-subtitle">${escapeHtml(contact.title)}</p>
      </div>
      <p class="contact-line">${escapeHtml(contact.location)} · ${escapeHtml(contact.phone)} · <a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a></p>
      <p class="contact-line"><a href="${escapeHtml(contact.portfolio)}">${escapeHtml(contact.portfolioLabel)}</a> · <a href="${escapeHtml(contact.github)}">${escapeHtml(contact.githubLabel)}</a> · <a href="${escapeHtml(contact.linkedin)}">${escapeHtml(contact.linkedinLabel)}</a></p>
    </header>

    <h2>Summary</h2>
    <p class="summary-text">${escapeHtml(summary)}</p>

    <h2>Technical Skills</h2>
    ${skillsHtml}

    <h2>Experience</h2>
    ${experienceHtml}

    <h2>Projects</h2>
    ${projectsHtml}

    <h2>Education</h2>
    ${educationHtml}
  </main>
</body>
</html>
`;

  assertCleanContent(html);
  return html;
}

function loadPlaywrightChromium() {
  try {
    return require('@playwright/test').chromium;
  } catch {
    try {
      return require('playwright').chromium;
    } catch {
      return null;
    }
  }
}

async function generatePdf(html) {
  const chromium = loadPlaywrightChromium();
  if (!chromium) {
    if (SKIP_IF_NO_BROWSER && fs.existsSync(PRIMARY_PDF_PATH) && fs.existsSync(LEGACY_PDF_PATH)) {
      console.log('Playwright not available in CI build environment; retaining committed resume PDFs.');
      return null;
    }
    throw new Error('Playwright Chromium is required to generate the ATS-safe PDF.');
  }

  let browser;
  try {
    const executablePath = resolveChromiumExecutable(chromium);
    browser = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  } catch (err) {
    if (SKIP_IF_NO_BROWSER && fs.existsSync(PRIMARY_PDF_PATH) && fs.existsSync(LEGACY_PDF_PATH)) {
      console.warn('Chromium launch unavailable in CI build; retaining committed resume PDFs.');
      return null;
    }
    throw err;
  }

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({
      format: 'Letter',
      displayHeaderFooter: false,
      printBackground: false,
      margin: {
        top: '0.4in',
        right: '0.46in',
        bottom: '0.4in',
        left: '0.46in',
      },
    });
    fs.mkdirSync(RESUME_DIR, { recursive: true });
    fs.writeFileSync(PRIMARY_PDF_PATH, pdfBuffer, { mode: 0o644 });
    fs.writeFileSync(LEGACY_PDF_PATH, pdfBuffer, { mode: 0o644 });
    fs.chmodSync(PRIMARY_PDF_PATH, 0o644);
    fs.chmodSync(LEGACY_PDF_PATH, 0o644);
    console.log(`Generated ATS-safe PDF: ${PRIMARY_PDF_PATH}`);
    console.log(`Synced legacy route PDF: ${LEGACY_PDF_PATH}`);
    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

function generateDocx(resumeData, projects) {
  const { contact, summary, technicalSkills, workExperience, education } = resumeData;
  const paragraphs = [
    { text: `${contact.name} — ${contact.title}`, style: 'name' },
    {
      text: `${contact.location} | ${contact.phone} | ${contact.email}`,
      style: 'contact',
    },
    {
      text: `${contact.portfolioLabel} | ${contact.githubLabel} | ${contact.linkedinLabel}`,
      style: 'contact',
    },
    { text: 'SUMMARY', style: 'heading' },
    { text: summary, style: 'body' },
    { text: 'TECHNICAL SKILLS', style: 'heading' },
    ...technicalSkills.map((g) => ({ text: `${g.category}: ${g.items}`, style: 'body' })),
    { text: 'EXPERIENCE', style: 'heading' },
    ...workExperience.flatMap((job) => [
      {
        text: `${job.role} — ${job.company} (${job.location}) | ${job.startDate} – ${job.endDate}`,
        style: 'subheading',
      },
      ...(job.bullets || []).map((b) => ({ text: `• ${b}`, style: 'bullet' })),
    ]),
    { text: 'PROJECTS', style: 'heading' },
    ...projects.flatMap((proj) => {
      const liveUrl = proj.liveUrl || proj.url || '';
      const cleanDomain = liveUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      const stack = (proj.resolvedStack || proj.techStack || []).slice(0, 6).join(', ');
      return [
        {
          text: `${proj.title}${cleanDomain ? ` (${cleanDomain})` : ''} — ${stack}`,
          style: 'subheading',
        },
        ...(proj.resolvedBullets || []).map((b) => ({ text: `• ${b}`, style: 'bullet' })),
      ];
    }),
    { text: 'EDUCATION', style: 'heading' },
    ...education.flatMap((edu) => [
      {
        text: `${edu.degree} — ${edu.institution} (${edu.location}) | ${edu.status}`,
        style: 'subheading',
      },
      ...(edu.details || []).map((d) => ({ text: `• ${d}`, style: 'bullet' })),
    ]),
  ];

  assertCleanContent(paragraphs.map((p) => p.text).join('\n'));

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'niloy-docx-'));
  const payloadPath = path.join(tmpDir, 'paragraphs.json');
  const pyScript = `
import json, zipfile, xml.sax.saxutils as sax

with open(${JSON.stringify(payloadPath)}, "r", encoding="utf-8") as f:
    items = json.load(f)

def p_xml(item):
    t = sax.escape(item["text"])
    st = item["style"]
    if st == "name":
        return f'<w:p><w:pPr><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="32"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "contact":
        return f'<w:p><w:pPr><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="18"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "heading":
        return f'<w:p><w:pPr><w:spacing w:before="130" w:after="50"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="1F2937"/></w:pBdr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="20"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "subheading":
        return f'<w:p><w:pPr><w:spacing w:before="70" w:after="20"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="19"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "bullet":
        return f'<w:p><w:pPr><w:ind w:left="260"/><w:spacing w:after="25"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="18"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    return f'<w:p><w:pPr><w:spacing w:after="45"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="18"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'

body = "".join(p_xml(i) for i in items)
doc_xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>{body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="640" w:right="720" w:bottom="640" w:left="720"/></w:sectPr></w:body>
</w:document>'''

content_types = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>'''

rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>'''

with zipfile.ZipFile(${JSON.stringify(DOCX_PATH)}, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml", content_types)
    z.writestr("_rels/.rels", rels)
    z.writestr("word/document.xml", doc_xml)
`;
  try {
    fs.mkdirSync(RESUME_DIR, { recursive: true });
    fs.writeFileSync(payloadPath, JSON.stringify(paragraphs), 'utf8');
    execFileSync('python3', ['-c', pyScript], { stdio: 'pipe' });
    fs.chmodSync(DOCX_PATH, 0o644);
    console.log(`Generated ATS-safe DOCX: ${DOCX_PATH}`);
    return true;
  } catch (err) {
    console.warn('DOCX generation skipped:', err.message);
    return false;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function writeSyncManifest(resumeData, portfolioData, pdfBuffer) {
  const sourceHash = computeSourceHash(resumeData, portfolioData);
  const pdfSha256 = crypto.createHash('sha256').update(pdfBuffer).digest('hex');
  const portfolioSlugs = (portfolioData.workData || [])
    .map((p) => p.slug || p.id)
    .filter(Boolean);

  const manifest = {
    schemaVersion: 1,
    sourceHash,
    pdfSha256,
    projectSlugs: resumeData.projectSlugs || [],
    acknowledgedFeaturedSlugs: resumeData.acknowledgedFeaturedSlugs || [],
    portfolioSlugs,
    builtAt: new Date().toISOString(),
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', { mode: 0o644 });
  console.log(`Updated sync manifest: ${MANIFEST_PATH}`);
}

async function main() {
  const resumeData = JSON.parse(fs.readFileSync(RESUME_DATA_PATH, 'utf8'));
  const portfolioData = JSON.parse(fs.readFileSync(PORTFOLIO_DATA_PATH, 'utf8'));
  const projects = selectProjects(resumeData, portfolioData);
  const html = buildResumeHtml(resumeData, projects);

  const pdfBuffer = await generatePdf(html);
  generateDocx(resumeData, projects);

  if (pdfBuffer) {
    writeSyncManifest(resumeData, portfolioData, pdfBuffer);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Failed to build resume:', err);
    process.exit(1);
  });
}

module.exports = {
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
  assertCleanContent,
};
