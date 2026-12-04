#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Generates an ATS-safe, single-column, reverse-chronological resume PDF
 * (and optional .docx via LibreOffice) from data/resume-data.json and
 * data/portfolio-data.json.
 *
 * Output targets:
 *   - public/resume/Niloy_Kumar_Mohonta_Resume.pdf
 *   - public/niloy.pdf
 *   - public/resume/Niloy_Kumar_Mohonta_Resume.docx (when libreoffice is installed)
 *
 * Pass --skip-if-no-browser for CI/Vercel build environments where Playwright
 * Chromium is unavailable; committed PDFs remain intact.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { resolveChromiumExecutable } = require('./resolve-chromium');

const ROOT_DIR = path.join(__dirname, '..');
const RESUME_DATA_PATH = path.join(ROOT_DIR, 'data', 'resume-data.json');
const PORTFOLIO_DATA_PATH = path.join(ROOT_DIR, 'data', 'portfolio-data.json');
const RESUME_DIR = path.join(ROOT_DIR, 'public', 'resume');
const PRIMARY_PDF_PATH = path.join(RESUME_DIR, 'Niloy_Kumar_Mohonta_Resume.pdf');
const LEGACY_PDF_PATH = path.join(ROOT_DIR, 'public', 'niloy.pdf');
const DOCX_PATH = path.join(RESUME_DIR, 'Niloy_Kumar_Mohonta_Resume.docx');

const SKIP_IF_NO_BROWSER = process.argv.includes('--skip-if-no-browser');

const FORBIDDEN_PATTERNS = [
  /gen\s*stella/i,
  /co-?founder/i,
  /tithyniloy/i,
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
  const bySlug = new Map(
    workData
      .filter((p) => {
        const slug = (p.slug || p.id || '').toLowerCase();
        return slug && slug !== 'tithyniloy' && slug !== 'vt' && slug !== 'portfolio';
      })
      .map((p) => [p.slug || p.id, p])
  );

  const selected = [];
  for (const slug of resumeData.projectSlugs || []) {
    const proj = bySlug.get(slug);
    if (proj) selected.push(proj);
  }
  return selected;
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
        .map((b) => `<li>${escapeHtml(b)}</li>`)
        .join('\n          ');
      return `
      <div class="entry">
        <p class="entry-title"><strong>${escapeHtml(job.role)}</strong> — ${escapeHtml(job.company)} (${escapeHtml(job.location)}) | ${escapeHtml(job.startDate)} - ${escapeHtml(job.endDate)}</p>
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
      const stack = (proj.techStack || []).slice(0, 6).join(', ');
      const highlight =
        (proj.architectureHighlights && proj.architectureHighlights[0]) ||
        proj.tagline ||
        proj.description;
      return `
      <div class="entry">
        <p class="entry-title"><strong>${escapeHtml(proj.title)}</strong>${cleanDomain ? ` (<a href="${escapeHtml(liveUrl)}">${escapeHtml(cleanDomain)}</a>)` : ''} — ${escapeHtml(stack)}</p>
        <ul>
          <li>${escapeHtml(highlight)}</li>
        </ul>
      </div>`;
    })
    .join('\n');

  const educationHtml = education
    .map((edu) => {
      const details = (edu.details || [])
        .map((d) => `<li>${escapeHtml(d)}</li>`)
        .join('\n          ');
      return `
      <div class="entry">
        <p class="entry-title"><strong>${escapeHtml(edu.degree)}</strong> — ${escapeHtml(edu.institution)} (${escapeHtml(edu.location)}) | ${escapeHtml(edu.status)}</p>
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
      margin: 0.38in 0.5in;
    }
    * {
      box-sizing: border-box;
    }
    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 10pt;
      line-height: 1.26;
      color: #111111;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }
    h1 {
      font-size: 17pt;
      font-weight: 700;
      margin: 0 0 2pt 0;
      color: #111111;
      letter-spacing: -0.01em;
    }
    .contact-line {
      font-size: 9.5pt;
      color: #222222;
      margin: 0 0 5pt 0;
    }
    .contact-line a {
      color: #111111;
      text-decoration: none;
    }
    h2 {
      font-size: 10.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #111111;
      border-bottom: 1pt solid #333333;
      padding-bottom: 1.5pt;
      margin: 6pt 0 3.5pt 0;
    }
    p {
      margin: 0 0 2.5pt 0;
    }
    .skill-line {
      margin: 0 0 2pt 0;
    }
    .entry {
      margin: 0 0 4pt 0;
      page-break-inside: avoid;
    }
    .entry-title {
      margin: 0 0 1.5pt 0;
    }
    .entry-title a {
      color: #111111;
      text-decoration: none;
    }
    ul {
      margin: 0 0 1pt 14pt;
      padding: 0;
    }
    li {
      margin: 0 0 1.5pt 0;
    }
  </style>
</head>
<body>
  <main>
    <h1>${escapeHtml(contact.name)}</h1>
    <p class="contact-line">
      ${escapeHtml(contact.location)} | ${escapeHtml(contact.phone)} | <a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a> | <a href="${escapeHtml(contact.linkedin)}">${escapeHtml(contact.linkedinLabel)}</a> | <a href="${escapeHtml(contact.portfolio)}">${escapeHtml(contact.portfolioLabel)}</a>
    </p>

    <h2>Summary</h2>
    <p>${escapeHtml(summary)}</p>

    <h2>Technical Skills</h2>
    ${skillsHtml}

    <h2>Work Experience</h2>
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
      return false;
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
      return false;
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
        top: '0.38in',
        right: '0.5in',
        bottom: '0.38in',
        left: '0.5in',
      },
    });
    fs.mkdirSync(RESUME_DIR, { recursive: true });
    fs.writeFileSync(PRIMARY_PDF_PATH, pdfBuffer);
    fs.writeFileSync(LEGACY_PDF_PATH, pdfBuffer);
    console.log(`Generated ATS-safe PDF: ${PRIMARY_PDF_PATH}`);
    console.log(`Synced legacy route PDF: ${LEGACY_PDF_PATH}`);
    return true;
  } finally {
    await browser.close();
  }
}

function generateDocx(resumeData, projects) {
  const { contact, summary, technicalSkills, workExperience, education } = resumeData;
  const paragraphs = [
    { text: contact.name, style: 'name' },
    {
      text: `${contact.location} | ${contact.phone} | ${contact.email} | ${contact.linkedinLabel} | ${contact.portfolioLabel}`,
      style: 'contact',
    },
    { text: 'SUMMARY', style: 'heading' },
    { text: summary, style: 'body' },
    { text: 'TECHNICAL SKILLS', style: 'heading' },
    ...technicalSkills.map((g) => ({ text: `${g.category}: ${g.items}`, style: 'body' })),
    { text: 'WORK EXPERIENCE', style: 'heading' },
    ...workExperience.flatMap((job) => [
      {
        text: `${job.role} — ${job.company} (${job.location}) | ${job.startDate} - ${job.endDate}`,
        style: 'subheading',
      },
      ...(job.bullets || []).map((b) => ({ text: `• ${b}`, style: 'bullet' })),
    ]),
    { text: 'PROJECTS', style: 'heading' },
    ...projects.flatMap((proj) => {
      const liveUrl = proj.liveUrl || proj.url || '';
      const cleanDomain = liveUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      const stack = (proj.techStack || []).slice(0, 6).join(', ');
      const highlight =
        (proj.architectureHighlights && proj.architectureHighlights[0]) ||
        proj.tagline ||
        proj.description;
      return [
        {
          text: `${proj.title}${cleanDomain ? ` (${cleanDomain})` : ''} — ${stack}`,
          style: 'subheading',
        },
        { text: `• ${highlight}`, style: 'bullet' },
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
        return f'<w:p><w:pPr><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="34"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "contact":
        return f'<w:p><w:pPr><w:spacing w:after="120"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="19"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "heading":
        return f'<w:p><w:pPr><w:spacing w:before="140" w:after="60"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="333333"/></w:pBdr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="22"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "subheading":
        return f'<w:p><w:pPr><w:spacing w:before="80" w:after="20"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="20"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    if st == "bullet":
        return f'<w:p><w:pPr><w:ind w:left="280"/><w:spacing w:after="30"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="20"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'
    return f'<w:p><w:pPr><w:spacing w:after="50"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="20"/></w:rPr><w:t>{t}</w:t></w:r></w:p>'

body = "".join(p_xml(i) for i in items)
doc_xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>{body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr></w:body>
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
    console.log(`Generated ATS-safe DOCX: ${DOCX_PATH}`);
    return true;
  } catch (err) {
    console.warn('DOCX generation skipped:', err.message);
    return false;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  const resumeData = JSON.parse(fs.readFileSync(RESUME_DATA_PATH, 'utf8'));
  const portfolioData = JSON.parse(fs.readFileSync(PORTFOLIO_DATA_PATH, 'utf8'));
  const projects = selectProjects(resumeData, portfolioData);
  const html = buildResumeHtml(resumeData, projects);

  await generatePdf(html);
  generateDocx(resumeData, projects);
}

main().catch((err) => {
  console.error('Failed to build resume:', err);
  process.exit(1);
});
