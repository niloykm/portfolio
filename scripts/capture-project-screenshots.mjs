#!/usr/bin/env node
/**
 * Deterministic Playwright screenshot capture script for niloykm.vercel.app.
 * Reads live project URLs from data/portfolio-data.json, captures 1440x900 @2x
 * above-the-fold screenshots, optimizes each to 1280x800 (16:10) WebP < 150KB
 * inside public/projects/, and logs any unreachable URLs without failing silently.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sharp = require("sharp");
let chromium;
try {
  ({ chromium } = require("@playwright/test"));
} catch {
  ({ chromium } = require("playwright"));
}

const DATA_JSON_PATH = path.join(__dirname, "..", "data", "portfolio-data.json");
const OUTPUT_DIR = path.join(__dirname, "..", "public", "projects");
const MAX_BYTES = 150 * 1024; // 150 KB strict ceiling
const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 800;
const EXCLUDED_SLUGS = new Set(["tithyniloy", "vt", "portfolio", "niloykm"]);
const QUALITY_STEPS = [84, 76, 68, 60, 52, 44, 36];

function resolveChromiumExecutable() {
  try {
    const defaultPath = chromium.executablePath();
    if (defaultPath && fs.existsSync(defaultPath)) {
      return undefined;
    }
  } catch {
    // Fallback to ~/.cache/ms-playwright scan
  }

  const cacheDir = path.join(os.homedir(), ".cache", "ms-playwright");
  if (!fs.existsSync(cacheDir)) return undefined;

  const entries = fs.readdirSync(cacheDir).sort().reverse();
  const candidates = [
    {
      prefix: "chromium_headless_shell-",
      rel: ["chrome-headless-shell-linux64", "chrome-headless-shell"],
    },
    {
      prefix: "chromium-",
      rel: ["chrome-linux64", "chrome"],
    },
  ];

  for (const { prefix, rel } of candidates) {
    for (const dir of entries) {
      if (!dir.startsWith(prefix)) continue;
      const candidatePath = path.join(cacheDir, dir, ...rel);
      if (fs.existsSync(candidatePath)) {
        return candidatePath;
      }
    }
  }

  return undefined;
}

function loadProjects() {
  const raw = fs.readFileSync(DATA_JSON_PATH, "utf8");
  const parsed = JSON.parse(raw);
  const workData = Array.isArray(parsed.workData) ? parsed.workData : [];

  return workData
    .filter((p) => {
      const slug = String(p.slug || p.id || "").toLowerCase();
      const url = String(p.liveUrl || p.url || "").toLowerCase();
      return (
        Boolean(slug) &&
        Boolean(url) &&
        !EXCLUDED_SLUGS.has(slug) &&
        !url.includes("tithyniloy") &&
        !url.includes("/vt") &&
        !url.includes("niloykm.vercel.app")
      );
    })
    .map((p) => ({
      id: p.id,
      slug: p.slug || p.id,
      title: p.title,
      url: p.liveUrl || p.url,
    }));
}

async function dismissBlockingBanners(page) {
  await page.evaluate(() => {
    const selectors = [
      '[id*="cookie" i]',
      '[class*="cookie" i]',
      '[id*="consent" i]',
      '[class*="consent" i]',
      '[role="dialog"]',
      '[aria-label*="cookie" i]',
      '[aria-label*="consent" i]',
      '[aria-label*="banner" i]',
    ];
    const nodes = Array.from(document.querySelectorAll(selectors.join(",")));
    for (const el of nodes) {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const buttons = Array.from(
        el.querySelectorAll('button, [role="button"], a[role="button"]')
      );
      const dismissBtn = buttons.find((btn) => {
        const label = (
          btn.textContent ||
          btn.getAttribute("aria-label") ||
          ""
        ).trim();
        return /^(accept|accept all|allow all|i agree|agree|got it|dismiss|close|ok|okay|understand|continue)$/i.test(
          label
        );
      });
      if (dismissBtn && typeof dismissBtn.click === "function") {
        dismissBtn.click();
      }
    }
  });
}

async function runPostLoadHook(page, slug) {
  if (slug !== "nflix") return;
  try {
    const guestBtn = page
      .getByRole("button", { name: /continue as guest/i })
      .first();
    if (await guestBtn.isVisible({ timeout: 2500 })) {
      await guestBtn.click();
      await page
        .waitForLoadState("networkidle", { timeout: 10000 })
        .catch(() => {});
      await page.waitForTimeout(1500);
    }
  } catch {
    // Stay on current page if guest button isn't present
  }
}

async function waitForPageReady(page) {
  await dismissBlockingBanners(page);
  await page.evaluate(async () => {
    window.scrollTo(0, 0);
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font readiness failures
      }
    }
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map(
        (img) =>
          img.complete ||
          new Promise((resolve) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
            setTimeout(resolve, 4000);
          })
      )
    );
  });
  await page.waitForTimeout(1200);
  await dismissBlockingBanners(page);
  await page.waitForTimeout(200);
}

async function encodeWebpUnderLimit(rawPngBuffer, outputPath) {
  let finalBuffer = null;
  let finalQuality = QUALITY_STEPS[QUALITY_STEPS.length - 1];

  for (const quality of QUALITY_STEPS) {
    const candidate = await sharp(rawPngBuffer)
      .resize(TARGET_WIDTH, TARGET_HEIGHT, {
        fit: "cover",
        position: "top",
        kernel: "lanczos3",
      })
      .webp({ quality, effort: 5 })
      .toBuffer();

    finalBuffer = candidate;
    finalQuality = quality;
    if (candidate.length < MAX_BYTES) {
      break;
    }
  }

  if (!finalBuffer) {
    throw new Error("Sharp failed to encode WebP buffer.");
  }

  fs.writeFileSync(outputPath, finalBuffer);
  return { sizeBytes: finalBuffer.length, quality: finalQuality };
}

async function captureProject(context, proj) {
  const page = await context.newPage();
  let statusCode = 0;

  try {
    let response = null;
    try {
      response = await page.goto(proj.url, {
        waitUntil: "networkidle",
        timeout: 20000,
      });
    } catch {
      try {
        response = await page.goto(proj.url, {
          waitUntil: "load",
          timeout: 18000,
        });
      } catch {
        response = await page.goto(proj.url, {
          waitUntil: "domcontentloaded",
          timeout: 15000,
        });
      }
    }

    statusCode = response ? response.status() : 0;
    if (statusCode >= 400) {
      return {
        slug: proj.slug,
        status: `SKIP_HTTP_${statusCode}`,
        dimensions: "-",
        sizeKB: "-",
        quality: "-",
        url: proj.url,
        ok: false,
      };
    }

    await runPostLoadHook(page, proj.slug);
    await waitForPageReady(page);

    const bodyCheck = await page.evaluate(() => {
      const text = (document.body?.innerText || "").trim();
      const children = document.body?.children?.length || 0;
      return { textLen: text.length, children };
    });

    if (bodyCheck.children === 0 || bodyCheck.textLen < 12) {
      return {
        slug: proj.slug,
        status: "SKIP_EMPTY_DOM",
        dimensions: "-",
        sizeKB: "-",
        quality: "-",
        url: proj.url,
        ok: false,
      };
    }

    const rawPngBuffer = await page.screenshot({
      type: "png",
      clip: { x: 0, y: 0, width: 1440, height: 900 },
    });

    const webpPath = path.join(OUTPUT_DIR, `${proj.slug}.webp`);
    const { sizeBytes, quality } = await encodeWebpUnderLimit(
      rawPngBuffer,
      webpPath
    );

    const sizeKB = (sizeBytes / 1024).toFixed(1);
    const overLimit = sizeBytes >= MAX_BYTES;

    return {
      slug: proj.slug,
      status: overLimit ? "OK_OVER_150KB" : "OK",
      dimensions: `${TARGET_WIDTH}x${TARGET_HEIGHT}`,
      sizeKB,
      quality: `q${quality}`,
      url: proj.url,
      ok: true,
    };
  } catch (err) {
    return {
      slug: proj.slug,
      status: `ERROR: ${err instanceof Error ? err.message.slice(0, 60) : String(err)}`,
      dimensions: "-",
      sizeKB: "-",
      quality: "-",
      url: proj.url,
      ok: false,
    };
  } finally {
    await page.close().catch(() => {});
  }
}

async function main() {
  const projects = loadProjects();
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  console.log(
    `Capturing ${projects.length} live project screenshots (1440x900 @2x -> 1280x800 WebP < 150KB)...`
  );

  const executablePath = resolveChromiumExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--font-render-hinting=none",
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });

  const results = [];

  try {
    for (const proj of projects) {
      console.log(`-> ${proj.title} (${proj.url})`);
      const res = await captureProject(context, proj);
      console.log(
        `   ${res.ok ? "OK" : "WARN"} | ${res.status} | ${res.dimensions} | ${res.sizeKB} KB | ${res.quality}`
      );
      results.push(res);
    }
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  console.log("\n================ 2026-12-22 CAPTURE SUMMARY ================");
  console.table(
    results.map(({ slug, status, dimensions, sizeKB, quality, url }) => ({
      slug,
      status,
      dimensions,
      sizeKB,
      quality,
      url,
    }))
  );

  const okList = results.filter((r) => r.ok).map((r) => r.slug);
  const failedList = results.filter((r) => !r.ok);

  fs.writeFileSync(
    path.join(os.tmpdir(), "portfolio-capture-result.json"),
    JSON.stringify({ capturedAt: "2026-12-22", okList, failedList, results }, null, 2)
  );

  console.log(
    `Captured: ${okList.length}/${results.length} | Skipped/Unreachable: ${failedList.length}`
  );
  if (failedList.length > 0) {
    console.warn("Unreachable/skipped targets:");
    for (const f of failedList) {
      console.warn(`  - ${f.slug}: ${f.status} (${f.url})`);
    }
  }
}

main().catch((err) => {
  console.error("Fatal capture error:", err);
  process.exit(1);
});
