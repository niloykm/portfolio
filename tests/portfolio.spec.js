/* eslint-disable @typescript-eslint/no-require-imports */
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const portfolioData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "portfolio-data.json"), "utf8")
);

function parseRgb(colorString) {
  const match = String(colorString).match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/
  );
  if (!match) {
    throw new Error(`Could not parse RGB color: ${colorString}`);
  }
  return [
    Math.round(Number(match[1])),
    Math.round(Number(match[2])),
    Math.round(Number(match[3])),
  ];
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance([r, g, b]) {
  const [rs, gs, bs] = [r, g, b].map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(rgbA, rgbB) {
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseScaleX(transformValue) {
  if (!transformValue || transformValue === "none") return 1;
  const matrixMatch = transformValue.match(/^matrix\(([^)]+)\)$/);
  if (matrixMatch) {
    const parts = matrixMatch[1].split(",").map((s) => parseFloat(s.trim()));
    return parts[0];
  }
  const matrix3dMatch = transformValue.match(/^matrix3d\(([^)]+)\)$/);
  if (matrix3dMatch) {
    const parts = matrix3dMatch[1].split(",").map((s) => parseFloat(s.trim()));
    return parts[0];
  }
  return NaN;
}

async function bootWithTheme(page, theme) {
  await page.addInitScript((targetTheme) => {
    try {
      window.localStorage.setItem("theme", targetTheme);
    } catch {
      // ignore storage errors
    }
  }, theme);
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  });
}

function attachRuntimeErrorCollectors(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedResponses = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("/api/admin/")) {
      failedResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  return { consoleErrors, pageErrors, failedResponses };
}

test.describe("Niloy Portfolio — Final Craft Pass Verification", () => {
  test("favicon /icon.svg serves bold solid geometric monogram with exact light & dark tokens", async ({
    request,
  }) => {
    const res = await request.get("/icon.svg");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/svg+xml");

    const svg = await res.text();
    expect(svg).toContain('viewBox="0 0 32 32"');
    expect(svg).toContain("#0E3E9B");
    expect(svg).toContain("#528CE0");
    expect(svg).toContain("prefers-color-scheme: dark");
    expect(svg).toContain("M2 10H8V30H2Z");
    expect(svg).toContain("M2 2H12L22 12V20.5L9.5 8H2Z");
    expect(svg).toContain("M10 11.5L22.5 24H30V30H20L10 20Z");
    expect(svg).toContain("M24 2H30V22H24Z");
    expect(svg).not.toContain("<rect");
    expect(svg).not.toMatch(/\bstroke\s*=|\bstroke-width\b/i);
    expect(svg).not.toMatch(
      /<filter|linearGradient|radialGradient|drop-shadow|feGaussianBlur|box-shadow/i
    );
  });

  for (const theme of ["light", "dark"]) {
    const expected =
      theme === "light"
        ? {
            nil: "#0E3E9B",
            paper: "#F6F5F0",
            oy: "#3B414B",
            km: "#68707C",
            nilMinContrast: 7.0,
          }
        : {
            nil: "#528CE0",
            paper: "#0B0C0E",
            oy: "#B8C0CC",
            km: "#7C8594",
            nilMinContrast: 4.5,
          };

    for (const vp of [
      { width: 390, height: 844, label: "390x844" },
      { width: 1440, height: 900, label: "1440x900" },
    ]) {
      test(`wordmark alignment, WCAG contrast, overflow-x: clip, sticky header & progress bar (${vp.label} / ${theme})`, async ({
        browser,
      }) => {
        const isMobile = vp.width < 768;
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          isMobile,
          hasTouch: isMobile,
        });
        const page = await context.newPage();
        const { consoleErrors, pageErrors, failedResponses } =
          attachRuntimeErrorCollectors(page);

        try {
          await bootWithTheme(page, theme);

          const htmlTheme = await page.evaluate(
            () => document.documentElement.dataset.theme
          );
          expect(htmlTheme).toBe(theme);

          // Check overflow-x: clip and no vertical scroll-snap on html/body
          const rootStyles = await page.evaluate(() => {
            const htmlCs = getComputedStyle(document.documentElement);
            const bodyCs = getComputedStyle(document.body);
            return {
              htmlOverflowX: htmlCs.overflowX,
              bodyOverflowX: bodyCs.overflowX,
              htmlSnapType: htmlCs.scrollSnapType,
              bodySnapType: bodyCs.scrollSnapType,
              scrollWidth: document.documentElement.scrollWidth,
              clientWidth: document.documentElement.clientWidth,
              hasLenisClass:
                document.documentElement.classList.contains("lenis"),
            };
          });
          expect(rootStyles.htmlOverflowX).toBe("clip");
          expect(rootStyles.bodyOverflowX).toBe("clip");
          expect(rootStyles.htmlSnapType).toBe("none");
          expect(rootStyles.bodySnapType).toBe("none");
          expect(rootStyles.scrollWidth).toBeLessThanOrEqual(
            rootStyles.clientWidth
          );

          // Never hijack mobile touch scrolling with Lenis
          if (isMobile) {
            expect(rootStyles.hasLenisClass).toBe(false);
          }

          // Inspect wordmark in both header and footer
          for (const containerSelector of ["header", "footer"]) {
            const metrics = await page.evaluate((selector) => {
              const container = document.querySelector(selector);
              if (!container) return null;
              const nil = container.querySelector('[data-wordmark-part="nil"]');
              const oy = container.querySelector('[data-wordmark-part="oy"]');
              const km = container.querySelector('[data-wordmark-part="km"]');
              const mark = container.querySelector('[data-logo-mark="true"]');
              if (!nil || !oy || !km || !mark) return null;

              const rectCount = mark.querySelectorAll("rect").length;
              const monogramPaths = Array.from(
                mark.querySelectorAll('[data-logo-monogram="true"]')
              );
              const monogramStyles = monogramPaths.map((pathEl) => {
                const cs = getComputedStyle(pathEl);
                return { fill: cs.fill, stroke: cs.stroke };
              });
              const markRect = mark.getBoundingClientRect();
              const wordmark = container.querySelector('[data-wordmark="true"]');
              const wordmarkRect = wordmark
                ? wordmark.getBoundingClientRect()
                : null;

              const containerBg = getComputedStyle(container).backgroundColor;
              const nilCs = getComputedStyle(nil);
              const oyCs = getComputedStyle(oy);
              const kmCs = getComputedStyle(km);

              const nilRect = nil.getBoundingClientRect();
              const oyRect = oy.getBoundingClientRect();
              const kmRect = km.getBoundingClientRect();

              return {
                text: `${nil.textContent}${oy.textContent}${km.textContent}`,
                containerBg,
                mark: {
                  rectCount,
                  pathCount: monogramPaths.length,
                  monogramStyles,
                  strokedCount: mark.querySelectorAll(
                    '[stroke]:not([stroke="none"])'
                  ).length,
                  width: markRect.width,
                  height: markRect.height,
                  centerY: markRect.top + markRect.height / 2,
                },
                wordmarkCenterY: wordmarkRect
                  ? wordmarkRect.top + wordmarkRect.height / 2
                  : null,
                nilColor: nilCs.color,
                oyColor: oyCs.color,
                kmColor: kmCs.color,
                fonts: [nilCs.fontFamily, oyCs.fontFamily, kmCs.fontFamily],
                sizes: [nilCs.fontSize, oyCs.fontSize, kmCs.fontSize],
                trackings: [
                  nilCs.letterSpacing,
                  oyCs.letterSpacing,
                  kmCs.letterSpacing,
                ],
                bottoms: [nilRect.bottom, oyRect.bottom, kmRect.bottom],
              };
            }, containerSelector);

            expect(metrics).not.toBeNull();
            expect(metrics.mark).not.toBeNull();
            expect(metrics.mark.rectCount).toBe(0);
            expect(metrics.mark.pathCount).toBe(4);
            expect(metrics.mark.strokedCount).toBe(0);
            expect(metrics.mark.width).toBe(metrics.mark.height);
            expect(metrics.mark.width).toBeGreaterThanOrEqual(
              containerSelector === "header" ? 24 : 20
            );
            expect(metrics.wordmarkCenterY).not.toBeNull();
            expect(
              Math.abs(metrics.mark.centerY - metrics.wordmarkCenterY)
            ).toBeLessThanOrEqual(3);
            expect(metrics.text).toBe("NILOY.KM");
            expect(metrics.fonts[0]).toBe(metrics.fonts[1]);
            expect(metrics.fonts[1]).toBe(metrics.fonts[2]);
            expect(metrics.sizes[0]).toBe(metrics.sizes[1]);
            expect(metrics.sizes[1]).toBe(metrics.sizes[2]);
            expect(metrics.trackings[0]).toBe(metrics.trackings[1]);
            expect(metrics.trackings[1]).toBe(metrics.trackings[2]);
            expect(
              Math.abs(metrics.bottoms[0] - metrics.bottoms[1])
            ).toBeLessThanOrEqual(1);
            expect(
              Math.abs(metrics.bottoms[1] - metrics.bottoms[2])
            ).toBeLessThanOrEqual(1);

            const nilRgb = parseRgb(metrics.nilColor);
            const oyRgb = parseRgb(metrics.oyColor);
            const kmRgb = parseRgb(metrics.kmColor);
            const bgRgb = parseRgb(metrics.containerBg);

            for (const pathStyle of metrics.mark.monogramStyles) {
              expect(pathStyle.stroke).toBe("none");
              const monogramRgb = parseRgb(pathStyle.fill);
              expect(monogramRgb).toEqual(hexToRgb(expected.nil));
              expect(contrastRatio(monogramRgb, bgRgb)).toBeGreaterThanOrEqual(
                expected.nilMinContrast
              );
            }

            expect(nilRgb).toEqual(hexToRgb(expected.nil));
            expect(oyRgb).toEqual(hexToRgb(expected.oy));
            expect(kmRgb).toEqual(hexToRgb(expected.km));

            expect(contrastRatio(nilRgb, bgRgb)).toBeGreaterThanOrEqual(
              expected.nilMinContrast
            );
            expect(contrastRatio(oyRgb, bgRgb)).toBeGreaterThanOrEqual(7.0);
            expect(contrastRatio(kmRgb, bgRgb)).toBeGreaterThanOrEqual(4.5);
          }

          // Verify scroll-progress hairline advances, matches --nil-primary, and sticky header stays pinned
          const progressBarInfo = await page.evaluate(() => {
            const bar = document.querySelector('[data-scroll-progress="true"]');
            if (!bar) return null;
            const cs = getComputedStyle(bar);
            return {
              transform: cs.transform,
              backgroundColor: cs.backgroundColor,
            };
          });
          expect(progressBarInfo).not.toBeNull();
          expect(parseRgb(progressBarInfo.backgroundColor)).toEqual(
            hexToRgb(expected.nil)
          );

          await page.evaluate(() => {
            const maxScroll = Math.max(
              0,
              document.documentElement.scrollHeight - window.innerHeight
            );
            window.scrollTo({
              top: Math.round(maxScroll * 0.55),
              behavior: "instant",
            });
          });
          await page.waitForTimeout(350);

          const afterScroll = await page.evaluate(() => {
            const header = document.querySelector("header");
            const bar = document.querySelector('[data-scroll-progress="true"]');
            return {
              headerTop: header ? header.getBoundingClientRect().top : null,
              barTransform: bar ? getComputedStyle(bar).transform : null,
            };
          });
          expect(afterScroll.headerTop).toBeCloseTo(0, 0);
          expect(parseScaleX(afterScroll.barTransform)).toBeGreaterThan(0.25);

          // On mobile, verify optional snap only on horizontal strips
          if (isMobile) {
            const featuredSnap = await page.evaluate(() => {
              const strip = document.querySelector(
                '[aria-label="Featured deployments filmstrip"]'
              );
              if (!strip) return { type: "", strictness: "" };
              const cs = getComputedStyle(strip);
              return {
                type: cs.scrollSnapType,
                strictness: cs
                  .getPropertyValue("--tw-scroll-snap-strictness")
                  .trim(),
              };
            });
            expect(featuredSnap.type).toContain("x");
            expect(featuredSnap.type).not.toContain("mandatory");
            expect(featuredSnap.strictness).toBe("proximity");
          }

          // Verify CSS Grid 0fr -> 1fr archive accordion & horizontal archive strip
          const archiveBtn = page.getByRole("button", {
            name: /ARCHIVE —/i,
          });
          await archiveBtn.scrollIntoViewIfNeeded();
          const archivePanel = page.locator("#archive-deployments-panel");
          await expect(archivePanel).toHaveAttribute("data-open", "false");
          const closedRows = await archivePanel.evaluate(
            (el) => getComputedStyle(el).gridTemplateRows
          );
          expect(closedRows).toBe("0px");

          await archiveBtn.click();
          await expect(archivePanel).toHaveAttribute("data-open", "true");
          await page.waitForTimeout(420);
          const openRows = await archivePanel.evaluate(
            (el) => parseFloat(getComputedStyle(el).gridTemplateRows)
          );
          expect(openRows).toBeGreaterThan(100);

          if (isMobile) {
            const archiveSnap = await page.evaluate(() => {
              const strip = document.querySelector('[data-archive-strip="true"]');
              if (!strip) return { type: "", strictness: "" };
              const cs = getComputedStyle(strip);
              return {
                type: cs.scrollSnapType,
                strictness: cs
                  .getPropertyValue("--tw-scroll-snap-strictness")
                  .trim(),
              };
            });
            expect(archiveSnap.type).toContain("x");
            expect(archiveSnap.type).not.toContain("mandatory");
            expect(archiveSnap.strictness).toBe("proximity");
          }

          expect(consoleErrors).toEqual([]);
          expect(pageErrors).toEqual([]);
          expect(failedResponses).toEqual([]);
        } finally {
          await context.close();
        }
      });
    }
  }

  test("reduced-motion renders all sections visibly with no Lenis and active progress bar (390x844 & 1440x900)", async ({
    browser,
  }) => {
    for (const vp of [
      { width: 390, height: 844, label: "390x844" },
      { width: 1440, height: 900, label: "1440x900" },
    ]) {
      const isMobile = vp.width < 768;
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        reducedMotion: "reduce",
        isMobile,
        hasTouch: isMobile,
      });
      const page = await context.newPage();
      const { consoleErrors, pageErrors, failedResponses } =
        attachRuntimeErrorCollectors(page);

      try {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await bootWithTheme(page, "dark");

        const hasLenis = await page.evaluate(() =>
          document.documentElement.classList.contains("lenis")
        );
        expect(hasLenis).toBe(false);

        for (const selector of [
          "#top",
          "#work",
          "#about",
          "#services",
          "#contact",
          "footer",
        ]) {
          const section = page.locator(selector);
          await expect(section).toBeVisible();
          await section.evaluate((el) =>
            el.scrollIntoView({ behavior: "instant" })
          );
          const opacity = await section.evaluate((el) =>
            parseFloat(getComputedStyle(el).opacity)
          );
          expect(opacity).toBeGreaterThan(0.95);
        }

        // Scroll-progress hairline still tracks scroll cleanly under reduced-motion
        await page.evaluate(() => {
          window.scrollTo({
            top: document.documentElement.scrollHeight - window.innerHeight,
            behavior: "instant",
          });
        });
        await page.waitForTimeout(100);
        const endScaleX = await page.evaluate(() => {
          const bar = document.querySelector('[data-scroll-progress="true"]');
          return bar ? getComputedStyle(bar).transform : null;
        });
        expect(parseScaleX(endScaleX)).toBeGreaterThan(0.9);

        expect(consoleErrors).toEqual([]);
        expect(pageErrors).toEqual([]);
        expect(failedResponses).toEqual([]);
      } finally {
        await context.close();
      }
    }
  });

  test("navigation anchor transitions, archive filtering, capabilities grid accordion, teardown drawer & data integrity", async ({
    page,
    request,
  }) => {
    const { consoleErrors, pageErrors, failedResponses } =
      attachRuntimeErrorCollectors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await bootWithTheme(page, "dark");

    // Verify fonts loaded
    const loadedFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => f.family.replace(/["']/g, "").toLowerCase());
    });
    expect(loadedFonts.some((f) => f.includes("space grotesk"))).toBe(true);
    expect(loadedFonts.some((f) => f.includes("inter"))).toBe(true);
    expect(loadedFonts.some((f) => f.includes("jetbrains mono"))).toBe(true);
    expect(loadedFonts.some((f) => f.includes("newsreader"))).toBe(true);

    // Data integrity & private exclusion checks
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/gen\s*stella/i);
    expect(bodyText).not.toMatch(/co-?founder/i);
    expect(bodyText).not.toMatch(/tithyniloy/i);
    expect(bodyText).not.toMatch(/commitment to craft/i);
    await expect(page.locator('a[href*="github.com/niloydiu"]')).toHaveCount(0);
    await expect(page.locator('#work a[href*="github.com"]')).toHaveCount(0);

    // Resume PDF validity check
    const resumeRes = await request.get("/niloy.pdf");
    expect(resumeRes.status()).toBe(200);
    expect(resumeRes.headers()["content-type"]).toContain("application/pdf");
    const resumeBytes = await resumeRes.body();
    expect(resumeBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");

    // Smooth section-anchor transition
    await page.getByRole("button", { name: /Explore Work/i }).click();
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const work = document.getElementById("work");
          return work ? Math.abs(work.getBoundingClientRect().top - 56) : 9999;
        })
      )
      .toBeLessThan(80);

    // Expand archive & verify filtering
    const archiveBtn = page.getByRole("button", { name: /ARCHIVE —/i });
    await archiveBtn.click();
    const archivePanel = page.locator("#archive-deployments-panel");
    await expect(archivePanel).toHaveAttribute("data-open", "true");
    await archivePanel.getByRole("tab", { name: "SYSTEMS" }).click();
    const systemsRows = await archivePanel.locator("ol[data-tier='archive'] li").count();
    expect(systemsRows).toBeGreaterThan(0);
    expect(systemsRows).toBeLessThan(portfolioData.workData.length);

    // Open & close Teardown drawer and verify scroll lock restoration
    await page
      .locator("#work ol[data-tier='featured'] button")
      .first()
      .click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden"
    );
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden"
    );

    // Capabilities CSS Grid accordion
    const secondCapTrigger = page.locator("#capability-trigger-02");
    const secondCapPanel = page.locator("#capability-panel-02");
    await secondCapTrigger.click();
    await expect(secondCapPanel).toHaveAttribute("data-open", "true");

    // Footer Back to Top
    await page.getByRole("button", { name: /Back to Top/i }).click();
    await expect
      .poll(async () => page.evaluate(() => window.scrollY))
      .toBeLessThan(80);

    // Check no broken images on rendered img elements
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("img"))
        .filter((img) => img.offsetParent !== null && img.complete && img.naturalWidth === 0)
        .map((img) => img.src);
    });
    expect(brokenImages).toEqual([]);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });
});
