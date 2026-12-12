#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Captures fresh desktop (1440x900) and mobile (390x844) viewport screenshots
 * for every showcased project in data/portfolio-data.json, saving optimized
 * .webp assets into public/projects/.
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { resolveChromiumExecutable } = require('./resolve-chromium');

let chromium;
try {
  ({ chromium } = require('@playwright/test'));
} catch {
  ({ chromium } = require('playwright'));
}

const DATA_JSON_PATH = path.join(__dirname, '..', 'data', 'portfolio-data.json');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'projects');

const EXCLUDED_SLUGS = new Set(['tithyniloy', 'vt', 'portfolio', 'niloykm']);
const VERCEL_ONLY = process.argv.includes('--vercel-only');

function loadProjects() {
  const raw = fs.readFileSync(DATA_JSON_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  const workData = Array.isArray(parsed.workData) ? parsed.workData : [];
  return workData
    .filter((p) => {
      const slug = (p.slug || p.id || '').toLowerCase();
      const url = (p.liveUrl || p.url || '').toLowerCase();
      const matchesScope = !VERCEL_ONLY || url.includes('.vercel.app');
      return (
        slug &&
        matchesScope &&
        !EXCLUDED_SLUGS.has(slug) &&
        !url.includes('tithyniloy') &&
        !url.includes('niloykm.vercel.app') &&
        Boolean(url)
      );
    })
    .map((p) => ({
      slug: p.slug || p.id,
      name: p.title,
      url: p.liveUrl || p.url,
      delay: 2500,
    }));
}

async function dismissTransientOverlays(page) {
  await page.evaluate(() => {
    const bannerSelectors = [
      '[id*="cookie" i]',
      '[class*="cookie" i]',
      '[id*="consent" i]',
      '[class*="consent" i]',
      '[role="dialog"]',
      '[aria-label*="cookie" i]',
      '[aria-label*="banner" i]',
    ];
    const containers = Array.from(document.querySelectorAll(bannerSelectors.join(',')));
    for (const container of containers) {
      const style = window.getComputedStyle(container);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const buttons = Array.from(container.querySelectorAll('button, [role="button"]'));
      const dismissBtn = buttons.find((btn) => {
        const text = (btn.textContent || btn.getAttribute('aria-label') || '').trim();
        return /^(accept|accept all|i agree|got it|dismiss|close|ok|okay|understand)$/i.test(text);
      });
      if (dismissBtn && typeof dismissBtn.click === 'function') {
        dismissBtn.click();
      }
    }
  });
}

async function waitForPageReady(page, delayMs) {
  await dismissTransientOverlays(page);
  await page.evaluate(async () => {
    window.scrollTo(0, 0);
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font readiness errors
      }
    }
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map(
        (img) =>
          img.complete ||
          new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
            setTimeout(resolve, 4000);
          })
      )
    );
  });
  await page.waitForTimeout(delayMs);
  await dismissTransientOverlays(page);
  await page.waitForTimeout(250);
}

async function runPostLoadHook(page, slug) {
  if (slug !== 'nflix') return;
  try {
    const guestBtn = page.getByRole('button', { name: /continue as guest/i }).first();
    if (await guestBtn.isVisible({ timeout: 2000 })) {
      await guestBtn.click();
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(1800);
    }
  } catch {
    // Proceed gracefully if guest mode is unavailable or page stays on sign-in
  }
}

async function captureViewport(context, proj, viewport, suffix = '') {
  const page = await context.newPage();
  await page.setViewportSize(viewport);
  try {
    try {
      await page.goto(proj.url, { waitUntil: 'networkidle', timeout: 22000 });
    } catch {
      await page.goto(proj.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    }
    await runPostLoadHook(page, proj.slug);
    await waitForPageReady(page, proj.delay);

    const rawPngBuffer = await page.screenshot({
      type: 'png',
      clip: { x: 0, y: 0, width: viewport.width, height: viewport.height },
    });

    const webpPath = path.join(OUTPUT_DIR, `${proj.slug}${suffix}.webp`);
    await sharp(rawPngBuffer).webp({ quality: 88, effort: 4 }).toFile(webpPath);

    const webpSize = fs.statSync(webpPath).size;
    return { ok: true, webpSize };
  } finally {
    await page.close();
  }
}

async function captureAll() {
  const projects = loadProjects();
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`Launching Playwright Chromium for ${projects.length} project targets (desktop + mobile)...`);
  const executablePath = resolveChromiumExecutable(chromium);
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
  });

  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  });

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });

  const results = [];

  for (const proj of projects) {
    console.log(`\nCapturing ${proj.name} (${proj.url})...`);
    try {
      const desktopRes = await captureViewport(desktopContext, proj, { width: 1440, height: 900 });
      const mobileRes = await captureViewport(mobileContext, proj, { width: 390, height: 844 }, '-mobile');
      console.log(
        `  OK: ${proj.slug}.webp (${(desktopRes.webpSize / 1024).toFixed(1)} KB) | ${proj.slug}-mobile.webp (${(mobileRes.webpSize / 1024).toFixed(1)} KB)`
      );
      results.push({
        slug: proj.slug,
        name: proj.name,
        desktopWebpKB: (desktopRes.webpSize / 1024).toFixed(1),
        mobileWebpKB: (mobileRes.webpSize / 1024).toFixed(1),
        status: 'OK',
      });
    } catch (err) {
      console.error(`  FAILED ${proj.slug}: ${err.message}`);
      results.push({
        slug: proj.slug,
        name: proj.name,
        status: 'ERROR: ' + err.message,
      });
    }
  }

  await desktopContext.close();
  await mobileContext.close();
  await browser.close();

  console.log('\n================ CAPTURE SUMMARY ================');
  console.table(results);

  const failures = results.filter((r) => r.status !== 'OK');
  if (failures.length > 0) {
    console.error(`${failures.length} project screenshot capture(s) failed.`);
    process.exitCode = 1;
  }
}

captureAll().catch((err) => {
  console.error('Fatal screenshot error:', err);
  process.exit(1);
});
