/* eslint-disable @typescript-eslint/no-require-imports */
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const portfolioData = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "..", "data", "portfolio-data.json"),
    "utf8"
  )
);

const TOTAL_PROJECTS = portfolioData.workData.length;
const FEATURED_COUNT = portfolioData.workData.filter((p) => p.featured).length;
const ARCHIVE_COUNT = TOTAL_PROJECTS - FEATURED_COUNT;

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

async function bootWithTheme(page, theme = "dark") {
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

test.describe("Niloy Portfolio — Ground-Truth Audit Suite", () => {
  test("favicon /icon.svg & /niloy.pdf integrity + zero forbidden exclusions", async ({
    page,
    request,
  }) => {
    // Logo / Favicon untouched (LOGO_REPLACE: NO)
    const iconRes = await request.get("/icon.svg");
    expect(iconRes.status()).toBe(200);
    expect(iconRes.headers()["content-type"]).toContain("image/svg+xml");
    const svg = await iconRes.text();
    expect(svg).toContain('viewBox="0 0 32 32"');
    expect(svg).toContain("#0E3E9B");
    expect(svg).toContain("#528CE0");
    expect(svg).toContain("M2 10H8V30H2Z");
    expect(svg).not.toContain("<rect");

    // Resume PDF returns HTTP 200 and valid PDF magic bytes
    const resumeRes = await request.get("/niloy.pdf");
    expect(resumeRes.status()).toBe(200);
    expect(resumeRes.headers()["content-type"]).toContain("application/pdf");
    const resumeBytes = await resumeRes.body();
    expect(resumeBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");

    // Content exclusions & DIU In Progress check
    await page.setViewportSize({ width: 1440, height: 900 });
    await bootWithTheme(page, "dark");

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/tithyniloy/i);
    expect(bodyText).not.toMatch(/gen\s*stella/i);
    expect(bodyText).not.toMatch(/co-?founder/i);
    expect(bodyText).not.toMatch(/commitment to craft/i);
    expect(bodyText).toMatch(/Daffodil International University/i);
    expect(bodyText).toMatch(/In Progress/i);
    await expect(page.locator('a[href*="github.com/niloydiu"]')).toHaveCount(0);
    await expect(page.locator('#work a[href*="github.com"]')).toHaveCount(0);

    // Header & Footer PortfolioLogo intact
    for (const sel of ["header", "footer"]) {
      const hasMark = await page
        .locator(`${sel} [data-logo-mark="true"]`)
        .count();
      expect(hasMark).toBeGreaterThanOrEqual(1);
    }
  });

  test("native scrolling, overflow-x: clip, exact anchor offsets, sticky rails & zero trapped opacity: 0", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors, failedResponses } =
      attachRuntimeErrorCollectors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await bootWithTheme(page, "dark");

    // Confirm zero Lenis class and overflow-x: clip
    const rootInfo = await page.evaluate(() => {
      const htmlCs = getComputedStyle(document.documentElement);
      const bodyCs = getComputedStyle(document.body);
      return {
        hasLenis: document.documentElement.classList.contains("lenis"),
        htmlOverflowX: htmlCs.overflowX,
        bodyOverflowX: bodyCs.overflowX,
      };
    });
    expect(rootInfo.hasLenis).toBe(false);
    expect(rootInfo.htmlOverflowX).toBe("clip");
    expect(rootInfo.bodyOverflowX).toBe("clip");

    // Native wheel scroll responds immediately
    const beforeY = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(180);
    const afterWheelY = await page.evaluate(() => window.scrollY);
    expect(afterWheelY - beforeY).toBeGreaterThan(450);

    // Every navbar anchor scrolls so its <h2> is visibly below the sticky header (zero overshoot!)
    for (const id of ["work", "about", "services", "contact"]) {
      await page.locator(`header nav a[href="#${id}"]`).click();
      await page.waitForTimeout(950);
      const pos = await page.evaluate((secId) => {
        const headerBottom =
          document.querySelector("header")?.getBoundingClientRect().bottom || 56;
        const h2 = document.querySelector(`#${secId} h2`);
        return {
          headerBottom: Math.round(headerBottom),
          h2Top: h2 ? Math.round(h2.getBoundingClientRect().top) : null,
          scrollY: Math.round(window.scrollY),
        };
      }, id);
      expect(pos.h2Top, `#${id} heading top`).not.toBeNull();
      expect(pos.h2Top, `#${id} heading must be below header`).toBeGreaterThanOrEqual(
        pos.headerBottom
      );
      expect(pos.h2Top, `#${id} heading must not sit too far down`).toBeLessThan(
        520
      );
    }

    // Sticky SectionRail stays pinned while scrolling inside #work
    await page.locator('header nav a[href="#work"]').click();
    await page.waitForTimeout(900);
    const railBefore = await page.evaluate(() =>
      Math.round(
        document.querySelector('[data-section-rail="01"]').getBoundingClientRect()
          .top
      )
    );
    await page.evaluate(() => window.scrollBy({ top: 700, behavior: "instant" }));
    await page.waitForTimeout(200);
    const railAfter = await page.evaluate(() =>
      Math.round(
        document.querySelector('[data-section-rail="01"]').getBoundingClientRect()
          .top
      )
    );
    expect(railAfter).toBeLessThanOrEqual(railBefore);
    expect(railAfter).toBeGreaterThanOrEqual(80);
    expect(railAfter).toBeLessThanOrEqual(112);

    // Expanded archive right preview <aside> stays pinned (not killed by overflow-hidden!)
    const archiveBtn = page.getByRole("button", {
      name: new RegExp(`View All ${TOTAL_PROJECTS}`, "i"),
    });
    await archiveBtn.scrollIntoViewIfNeeded();
    await archiveBtn.click();
    await page.waitForTimeout(500);

    const archivePanel = page.locator("#archive-deployments-panel");
    await expect(archivePanel).toHaveAttribute("data-overflow-visible", "true");

    const asideBefore = await page.evaluate(() => {
      const aside = document.querySelector("[data-archive-preview='true']");
      return aside ? Math.round(aside.getBoundingClientRect().top) : null;
    });
    await page.evaluate(() => window.scrollBy({ top: 550, behavior: "instant" }));
    await page.waitForTimeout(200);
    const asideAfter = await page.evaluate(() => {
      const aside = document.querySelector("[data-archive-preview='true']");
      return aside ? Math.round(aside.getBoundingClientRect().top) : null;
    });
    expect(asideBefore).not.toBeNull();
    expect(asideAfter).toBeGreaterThanOrEqual(80);
    expect(asideAfter).toBeLessThanOrEqual(120);

    // Zero elements trapped at opacity: 0 after scrolling through entire page
    await page.evaluate(() =>
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      })
    );
    await page.waitForTimeout(450);
    const stuckHidden = await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll("main *")) {
        if (el.classList.contains("sr-only")) continue;
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        if (
          parseFloat(cs.opacity) < 0.05 &&
          cs.visibility !== "hidden" &&
          rect.height > 12 &&
          rect.width > 12
        ) {
          bad.push({
            tag: el.tagName,
            text: (el.textContent || "").trim().slice(0, 40),
          });
        }
      }
      return bad;
    });
    expect(stuckHidden).toEqual([]);

    // Footer Back to Top scrolls to y = 0
    await page.getByRole("button", { name: /Back to Top/i }).click();
    await expect
      .poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 })
      .toBeLessThan(15);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });

  test("single-source-of-truth counting: categories sum to 19, stack chips, search, contiguous indices", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await bootWithTheme(page, "dark");

    // Hero live count matches dataset
    await expect(
      page.locator("#top").getByText(`${TOTAL_PROJECTS} LIVE SYSTEMS`)
    ).toBeVisible();

    // Initially collapsed: 6 featured shown out of 19
    await expect(page.locator("[data-showing-count='true']")).toContainText(
      `Showing ${FEATURED_COUNT} of ${TOTAL_PROJECTS}`
    );

    // Mutually exclusive category tabs: sum of non-All counts === All === TOTAL_PROJECTS
    const tabs = page.locator('#work [role="tablist"] [role="tab"]');
    const tabCount = await tabs.count();
    expect(tabCount).toBe(4);

    // Exact taxonomy & counts
    const expectedCategories = {
      All: TOTAL_PROJECTS,
      "Production & Client Work": 3,
      "SaaS, Apps & Tools": 9,
      "Web Platforms & Commerce": 7,
    };

    let nonAllSum = 0;
    for (let i = 0; i < tabCount; i++) {
      const tab = tabs.nth(i);
      const cat = await tab.getAttribute("data-category-tab");
      const badgeCount = Number(await tab.getAttribute("data-category-count"));
      expect(badgeCount).toBe(expectedCategories[cat]);
      if (cat !== "All") {
        nonAllSum += badgeCount;
      }
    }
    expect(nonAllSum).toBe(TOTAL_PROJECTS);

    // Default "All" view orders the 3 Production & Client Work items first
    const firstThreeFeaturedIds = await page.evaluate(() =>
      Array.from(document.querySelectorAll("#work [data-featured-plate]"))
        .slice(0, 3)
        .map((el) => el.getAttribute("data-featured-plate"))
    );
    expect(firstThreeFeaturedIds).toEqual([
      "scholarpass",
      "tripbooking",
      "scholarpass-org",
    ]);

    // Every visible featured plate renders an engagementType badge
    const featuredBadges = await page
      .locator("#work [data-featured-plate] [data-engagement-badge]")
      .count();
    expect(featuredBadges).toBe(FEATURED_COUNT);

    // Click EVERY non-All category tab and verify rendered count + contiguous 01..N indices
    for (let i = 1; i < tabCount; i++) {
      const tab = tabs.nth(i);
      const badgeCount = Number(await tab.getAttribute("data-category-count"));
      await tab.click();
      await page.waitForTimeout(200);

      const featured = await page.locator("#work [data-featured-plate]").count();
      const archive = await page
        .locator('#work [data-tier="archive"] > li')
        .count();
      expect(featured + archive).toBe(badgeCount);

      await expect(page.locator("[data-showing-count='true']")).toContainText(
        `Showing ${badgeCount} of ${badgeCount} matching (${TOTAL_PROJECTS} total)`
      );

      // Verify contiguous row numbering 01..N
      const renderedIndices = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll("#work [data-display-index]")
        ).map((el) => el.getAttribute("data-display-index"))
      );
      const expectedIndices = Array.from({ length: badgeCount }, (_, idx) =>
        String(idx + 1).padStart(2, "0")
      );
      expect(renderedIndices).toEqual(expectedIndices);
    }

    // Reset to All and expand archive to assert all 19 visible with 19 bespoke SVG logos
    await tabs.first().click();
    await page.waitForTimeout(150);
    await page
      .getByRole("button", {
        name: new RegExp(`View All ${TOTAL_PROJECTS}`, "i"),
      })
      .click();
    await page.waitForTimeout(350);

    const allFeatured = await page.locator("#work [data-featured-plate]").count();
    const allArchive = await page
      .locator('#work [data-tier="archive"] > li')
      .count();
    expect(allFeatured).toBe(FEATURED_COUNT);
    expect(allArchive).toBe(ARCHIVE_COUNT);
    expect(allFeatured + allArchive).toBe(TOTAL_PROJECTS);
    await expect(page.locator("[data-showing-count='true']")).toContainText(
      `Showing ${TOTAL_PROJECTS} of ${TOTAL_PROJECTS}`
    );

    // Every stack filter chip renders exact count advertised on the chip
    const chips = page.locator("#work [data-stack-chip]");
    const chipCount = await chips.count();
    expect(chipCount).toBeGreaterThanOrEqual(6);
    for (let i = 0; i < chipCount; i++) {
      const chip = chips.nth(i);
      const advertised = Number(await chip.getAttribute("data-stack-count"));
      if (advertised === 0) continue;
      await chip.click();
      await page.waitForTimeout(150);
      const rendered =
        (await page.locator("#work [data-featured-plate]").count()) +
        (await page.locator('#work [data-tier="archive"] > li').count());
      expect(rendered).toBe(advertised);
      await chip.click(); // toggle off
      await page.waitForTimeout(150);
    }

    // Instant search + empty state recovery
    const searchInput = page.locator("#project-search");
    await searchInput.fill("Kubernetes");
    await page.waitForTimeout(150);
    const k8sMatches =
      (await page.locator("#work [data-featured-plate]").count()) +
      (await page.locator('#work [data-tier="archive"] > li').count());
    expect(k8sMatches).toBeGreaterThanOrEqual(1);

    await searchInput.fill("zzznonexistentprojectxyz");
    await page.waitForTimeout(150);
    await expect(page.locator("[data-empty-state='true']")).toBeVisible();
    await page
      .locator("[data-empty-state='true']")
      .getByRole("button", { name: /Reset Filters/i })
      .click();
    await page.waitForTimeout(150);
    await expect(searchInput).toHaveValue("");
  });

  test("exhaustive interactive controls: Cmd+K, theme toggle, copy email, drawers, accordions, contact form", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const { consoleErrors, pageErrors, failedResponses } =
      attachRuntimeErrorCollectors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await bootWithTheme(page, "dark");

    // 1. Copy Email button morphs to Copied and writes clipboard
    const heroCopy = page.locator("#top [data-copy-email='true']");
    await heroCopy.click();
    await expect(heroCopy).toHaveAttribute("data-copied", "true");
    await expect(heroCopy).toContainText(/Copied/i);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe("niloykumarmohonta@gmail.com");

    // 2. Hero showcase tab switching
    const showcaseTabs = page.locator(
      '[data-hero-showcase="true"] [role="tablist"] [role="tab"]'
    );
    expect(await showcaseTabs.count()).toBe(FEATURED_COUNT);
    await showcaseTabs.nth(1).click();
    await expect(showcaseTabs.nth(1)).toHaveAttribute("aria-selected", "true");

    // 3. Theme toggle Dark <-> Light
    const themeBtn = page.locator('header button[aria-label*="theme" i]');
    await themeBtn.click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.theme)
      )
      .toBe("light");
    await themeBtn.click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.theme)
      )
      .toBe("dark");

    // 4. Command Palette (Cmd+K / button) open, search, Escape close, body scroll-lock released
    await page.locator('[data-command-trigger="true"]').click();
    const palette = page.locator('[data-command-palette="true"]');
    await expect(palette).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden"
    );
    await page.locator("#command-palette-input").fill("SynapFlow");
    await expect(
      palette.getByRole("button", { name: /SynapFlow/i }).first()
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(palette).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden"
    );

    // Open via Ctrl+K keyboard shortcut and open a project teardown directly
    await page.keyboard.press("Control+k");
    await expect(palette).toBeVisible();
    await page.locator("#command-palette-input").fill("NexusOps");
    await palette.getByRole("button", { name: /NexusOps/i }).first().click();
    const drawer = page.locator("[data-drawer-mode]");
    await expect(drawer).toBeVisible();
    await expect(palette).toHaveCount(0);
    await expect(drawer).toContainText(/NexusOps/i);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden"
    );
    // Zero GitHub links inside drawer
    await expect(drawer.locator('a[href*="github.com"]')).toHaveCount(0);
    // Close via Escape -> scroll-lock released
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden"
    );

    // Open drawer from Featured plate & close via Close button
    await page
      .locator('#work [data-featured-plate] button', { hasText: /Teardown/i })
      .first()
      .click();
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: /Close technical teardown/i }).click();
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden"
    );

    // 5. All Live Demo links in #work project plates/rows have valid https:// href and target="_blank"
    const liveLinks = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          '#work [data-featured-plate] a, #work [data-tier="archive"] a'
        )
      ).map((a) => ({
        href: a.getAttribute("href"),
        target: a.getAttribute("target"),
      }))
    );
    expect(liveLinks.length).toBeGreaterThanOrEqual(FEATURED_COUNT);
    for (const link of liveLinks) {
      expect(link.href).toMatch(/^https:\/\//);
      expect(link.target).toBe("_blank");
    }

    // 6. All 4 Technical Capabilities accordion rows expand & collapse cleanly
    for (const idx of ["01", "02", "03", "04"]) {
      const trigger = page.locator(`#capability-trigger-${idx}`);
      const row = page.locator(`[data-capability-row="${idx}"]`);
      const wasExpanded = (await row.getAttribute("data-expanded")) === "true";
      if (!wasExpanded) {
        await trigger.click();
        await expect(row).toHaveAttribute("data-expanded", "true");
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
      }
      await trigger.click();
      await expect(row).toHaveAttribute("data-expanded", "false");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }

    // 7. Contact form validation (empty -> invalid email -> valid clears alerts)
    const submitBtn = page.locator('#contact button[type="submit"]');
    await submitBtn.click();
    await expect(page.locator("#contact-name-error")).toBeVisible();
    await expect(page.locator("#contact-email-error")).toBeVisible();
    await expect(page.locator("#contact-message-error")).toBeVisible();

    await page.locator("#contact-name").fill("Jane Engineer");
    await page.locator("#contact-email").fill("not-an-email");
    await page.locator("#contact-message").fill("Short");
    await submitBtn.click();
    await expect(page.locator("#contact-email-error")).toBeVisible();
    await expect(page.locator("#contact-message-error")).toBeVisible();

    await page.locator("#contact-email").fill("jane@example.com");
    await page
      .locator("#contact-message")
      .fill("Interested in discussing a full-stack engineering role.");
    await expect(page.locator("#contact-name-error")).toHaveCount(0);
    await expect(page.locator("#contact-email-error")).toHaveCount(0);
    await expect(page.locator("#contact-message-error")).toHaveCount(0);

    // 8. Social profile links valid
    await expect(
      page.locator('#contact a[href="https://github.com/niloykm"]')
    ).toBeVisible();
    await expect(
      page.locator(
        '#contact a[href="https://linkedin.com/in/niloykumarmohonta000"]'
      )
    ).toBeVisible();
    await expect(page.locator('#contact a[href="/niloy.pdf"]')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });

  test("responsive zero-overflow, loaded fonts, images & reduced-motion across 320px–1440px", async ({
    browser,
  }) => {
    const viewports = [
      { width: 320, height: 568, isMobile: true },
      { width: 375, height: 812, isMobile: true },
      { width: 390, height: 844, isMobile: true },
      { width: 768, height: 1024, isMobile: false },
      { width: 1440, height: 900, isMobile: false },
    ];

    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.isMobile,
        hasTouch: vp.isMobile,
      });
      const page = await context.newPage();
      const { consoleErrors, pageErrors, failedResponses } =
        attachRuntimeErrorCollectors(page);

      try {
        await bootWithTheme(page, "dark");

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          hasLenis: document.documentElement.classList.contains("lenis"),
          loadedFonts: Array.from(document.fonts)
            .filter((f) => f.status === "loaded")
            .map((f) => f.family.replace(/["']/g, "").toLowerCase()),
          brokenImages: Array.from(document.querySelectorAll("img"))
            .filter(
              (img) =>
                img.offsetParent !== null &&
                img.complete &&
                img.naturalWidth === 0
            )
            .map((img) => img.src),
        }));

        expect(metrics.hasLenis).toBe(false);
        expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
        expect(metrics.brokenImages).toEqual([]);
        expect(
          metrics.loadedFonts.some((f) => f.includes("space grotesk"))
        ).toBe(true);
        expect(metrics.loadedFonts.some((f) => f.includes("manrope"))).toBe(
          true
        );
        expect(
          metrics.loadedFonts.some((f) => f.includes("jetbrains mono"))
        ).toBe(true);

        expect(consoleErrors).toEqual([]);
        expect(pageErrors).toEqual([]);
        expect(failedResponses).toEqual([]);
      } finally {
        await context.close();
      }
    }

    // Reduced motion verification
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmCtx.newPage();
    try {
      await rmPage.emulateMedia({ reducedMotion: "reduce" });
      await bootWithTheme(rmPage, "dark");
      expect(
        await rmPage.evaluate(() =>
          document.documentElement.classList.contains("lenis")
        )
      ).toBe(false);
      for (const sel of ["#top", "#work", "#about", "#services", "#contact"]) {
        const opacity = await rmPage
          .locator(sel)
          .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
        expect(opacity).toBeGreaterThan(0.95);
      }
    } finally {
      await rmCtx.close();
    }
  });
});
