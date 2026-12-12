const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const portfolioData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "portfolio-data.json"), "utf8")
);

test.describe("Niloy Portfolio — Hiring Conversion, Integrity & Anti-Slop Verification", () => {
  test("should render truthful above-the-fold Hero identity, proof, and focused CTAs", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Niloy Kumar Mohonta/);

    const hero = page.locator("#top");
    await expect(hero).toContainText("Niloy Kumar Mohonta");
    await expect(hero).toContainText("Full-Stack Software Engineer");
    await expect(hero).toContainText("ScholarPASS");
    await expect(hero).toContainText("TripBooking.ai");
    await expect(hero).not.toContainText(/Gen\s*Stella/i);
    await expect(hero).not.toContainText(/Co-?Founder/i);

    await expect(hero.getByRole("link", { name: /Explore Shipped Projects/i })).toBeVisible();
    await expect(hero.getByRole("link", { name: /Download Resume/i })).toBeVisible();
    await expect(hero.getByRole("button", { name: /Copy email/i })).toBeVisible();

    // Verified @niloykm GitHub links (no dead @niloydiu links)
    const deadLinks = page.locator('a[href*="github.com/niloydiu"]');
    await expect(deadLinks).toHaveCount(0);
    const liveGithubLinks = page.locator('a[href*="github.com/niloykm"]');
    expect(await liveGithubLinks.count()).toBeGreaterThan(0);
  });

  test("should display synced projects without GitHub source links or excluded apps and load screenshots cleanly", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/gen\s*stella/i);
    expect(bodyText).not.toMatch(/co-?founder/i);
    expect(bodyText).not.toMatch(/tithyniloy/i);

    const projectsSection = page.locator("#projects");
    await expect(projectsSection).toBeVisible();
    await expect(projectsSection).toContainText("Featured Engineering Projects");
    await expect(projectsSection).not.toContainText("tithyniloy");
    await expect(page.locator('a[href*="tithyniloy"], a[href*="/vt"]')).toHaveCount(0);

    // Zero GitHub/source-code links or Private Repo labels inside #projects
    await expect(projectsSection.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(projectsSection).not.toContainText(/Private Repo/i);

    // Verify project screenshots load with non-zero naturalWidth when scrolled into view
    const images = projectsSection.locator("article img");
    const imageCount = await images.count();
    expect(imageCount).toBeGreaterThan(0);
    for (let i = 0; i < imageCount; i++) {
      const img = images.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }

    // Verify category tab count matches rendered cards dynamically from data/portfolio-data.json
    const expectedSystemsCount = portfolioData.workData.filter(
      (p) => p.filterCategory === "Systems & DevOps"
    ).length;
    const systemsTab = projectsSection.getByRole("tab", { name: /Systems & DevOps/i });
    await systemsTab.click();
    const renderedArticles = projectsSection.locator("article");
    await expect(renderedArticles).toHaveCount(expectedSystemsCount);

    // Open technical teardown modal and verify structured sections, mobile toggle, and zero source links
    await projectsSection.getByRole("button", { name: /Inspect technical teardown/i }).first().click();
    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible();
    await expect(modal).toContainText("01 // Problem");
    await expect(modal).toContainText("02 // System Architecture & Stack");
    await expect(modal).toContainText("03 // Key Engineering Trade-offs");
    await expect(modal).toContainText("04 // Visual Identity & Domain Design System");
    await modal.getByRole("button", { name: /^Mobile$/i }).click();
    const modalImg = modal.locator("img").first();
    await expect(modalImg).toBeVisible();
    await expect.poll(async () => {
      return modalImg.evaluate((img) => img.complete && img.naturalWidth > 0);
    }).toBe(true);
    await modal.getByRole("button", { name: /^Desktop$/i }).click();
    await expect(modal.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(modal).not.toContainText(/Private Client Repo/i);
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);
  });

  test("should render equal-height Contact section cards on desktop", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const leftCard = page.getByTestId("contact-direct-card");
    const rightCard = page.getByTestId("contact-form-card");
    await expect(leftCard).toBeVisible();
    await expect(rightCard).toBeVisible();

    const leftBox = await leftCard.boundingBox();
    const rightBox = await rightCard.boundingBox();
    expect(leftBox).not.toBeNull();
    expect(rightBox).not.toBeNull();
    expect(Math.abs(leftBox.height - rightBox.height)).toBeLessThanOrEqual(1);
  });

  test("should render truthful Experience Ledger, verified metrics, and opt-in interactive CLI", async ({
    page,
  }) => {
    await page.goto("/");

    const aboutSection = page.locator("#about");
    await expect(aboutSection).toBeVisible();
    await expect(aboutSection).toContainText("ScholarPASS");
    await expect(aboutSection).toContainText("TripBooking.ai");
    await expect(aboutSection).toContainText("TutorsPlan");
    await expect(aboutSection).toContainText("Daffodil International University");
    await expect(aboutSection).toContainText("Public Repos");
    await expect(aboutSection).toContainText("Years Exp");
    await expect(aboutSection).toContainText("Live Apps");
    await expect(aboutSection).not.toContainText("Commitment to Craft");

    // Terminal is opt-in (collapsed by default)
    await expect(page.locator("#terminal-command-input")).toHaveCount(0);
    await aboutSection.getByRole("button", { name: /Launch interactive developer terminal/i }).click();

    const terminalInput = page.locator("#terminal-command-input");
    await expect(terminalInput).toBeVisible();

    await terminalInput.fill("skills");
    await terminalInput.press("Enter");
    await expect(page.locator('[role="log"]')).toContainText("NestJS");
    await expect(page.locator('[role="log"]')).toContainText("PostgreSQL");

    await terminalInput.fill("cat resume");
    await terminalInput.press("Enter");
    await expect(page.locator('[role="log"]')).toContainText("Download Full Resume (PDF)");
  });

  test("should have 4 consolidated navbar links and open Command Palette on Ctrl+K", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const nav = page.locator('nav[aria-label="Main Navigation"]');
    await expect(nav).toContainText("Projects");
    await expect(nav).toContainText("Experience");
    await expect(nav).toContainText("Capabilities");
    await expect(nav).toContainText("Contact");

    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Command Palette" });
    await expect(dialog).toBeVisible();
  });

  test("should have zero horizontal overflow across 360px, 390px mobile, 768px tablet, and 1440px desktop viewports", async ({
    page,
  }) => {
    const viewports = [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/");

      const overflow = await page.evaluate(() => {
        return (
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
        );
      });
      expect(overflow).toBe(false);
    }
  });

  test("should keep /api/github-stats liveDeployments synced, support Hero stack filtering, avoid dead-end Stack Matrix buttons, and avoid footer button overlap", async ({
    page,
    request,
  }) => {
    const consoleErrors = [];
    const failedRequests = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("requestfailed", (req) => {
      failedRequests.push(`${req.url()} -> ${req.failure()?.errorText}`);
    });

    const statsRes = await request.get("/api/github-stats");
    expect(statsRes.ok()).toBe(true);
    const statsJson = await statsRes.json();
    expect(statsJson.liveDeployments).toBe(portfolioData.workData.length);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);

    // Clicking a Hero core stack chip filters #projects
    const hero = page.locator("#top");
    await hero.getByRole("button", { name: /Filter shipped projects by NestJS/i }).click();
    const projectsSection = page.locator("#projects");
    await expect(projectsSection).toContainText(/Filtered by stack:\s*NestJS/i);

    // Clear filter
    await projectsSection.getByRole("button", { name: /Clear NestJS stack filter/i }).click();

    // Zero dead-end filter buttons for TypeORM or WebSockets in #services
    const services = page.locator("#services");
    await expect(services.getByRole("button", { name: /TypeORM/i })).toHaveCount(0);
    await expect(services.getByRole("button", { name: /WebSockets/i })).toHaveCount(0);

    // On mobile 390x844 at footer, floating Back-to-Top button hides when footer is in view
    await page.setViewportSize({ width: 390, height: 844 });
    const footer = page.locator("footer");
    await footer.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(page.getByRole("button", { name: "Scroll back to top of page" })).toHaveCount(0);
    await expect(footer.getByRole("button", { name: "Back to top of page" })).toBeVisible();
  });

  test("should serve valid, byte-identical ATS-safe resume PDFs at /niloy.pdf and /resume/Niloy_Kumar_Mohonta_Resume.pdf", async ({
    request,
  }) => {
    const legacyRes = await request.get("/niloy.pdf");
    expect(legacyRes.status()).toBe(200);
    expect(legacyRes.headers()["content-type"]).toContain("application/pdf");
    const legacyBody = await legacyRes.body();
    expect(legacyBody.subarray(0, 5).toString("utf8")).toBe("%PDF-");

    const primaryRes = await request.get("/resume/Niloy_Kumar_Mohonta_Resume.pdf");
    expect(primaryRes.status()).toBe(200);
    expect(primaryRes.headers()["content-type"]).toContain("application/pdf");
    const primaryBody = await primaryRes.body();
    expect(primaryBody.equals(legacyBody)).toBe(true);
  });

  test("should load Plus Jakarta Sans and JetBrains Mono, show live GMT+6 Dhaka clock, and switch Hero architecture layers", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const loadedFontFamilies = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => f.family.replace(/["']/g, ""));
    });
    expect(
      loadedFontFamilies.some((fam) => fam.toLowerCase().includes("plus jakarta sans"))
    ).toBe(true);
    expect(
      loadedFontFamilies.some((fam) => fam.toLowerCase().includes("jetbrains mono"))
    ).toBe(true);

    const hero = page.locator("#top");
    await expect(hero).toContainText(/GMT\+6/);

    const archTabs = hero.getByRole("tablist", {
      name: /Inspect production architecture layers/i,
    });
    await archTabs.getByRole("tab", { name: /API & RBAC/i }).click();
    await expect(hero).toContainText("NestJS / Node.js");

    await archTabs.getByRole("tab", { name: /Data & Infra/i }).click();
    await expect(hero).toContainText("PostgreSQL ACID");
  });

  test("should lock body scroll in slide-over Teardown drawer and support Cmd+K semantic project search", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Open slide-over Technical Teardown drawer
    await page
      .locator("#projects")
      .getByRole("button", { name: /Inspect technical teardown/i })
      .first()
      .click();

    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();

    const overflowWhenOpen = await page.evaluate(
      () => document.body.style.overflow
    );
    expect(overflowWhenOpen).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);

    const overflowAfterClose = await page.evaluate(
      () => document.body.style.overflow
    );
    expect(overflowAfterClose).not.toBe("hidden");

    // Open Command Palette and run semantic search by domain/architecture keyword
    await page.keyboard.press("Control+k");
    const palette = page.getByRole("dialog", { name: "Command Palette" });
    await expect(palette).toBeVisible();

    const input = palette.locator("#command-palette-input");
    await input.fill("warehouse");
    await expect(palette).toContainText("Niloy Inventory");
    await input.press("Enter");

    await expect(palette).toHaveCount(0);
    const openedFromPalette = page.getByRole("dialog", { name: "Niloy Inventory" });
    await expect(openedFromPalette).toBeVisible();
    await expect(openedFromPalette).toContainText("Niloy Inventory");
    await expect(openedFromPalette).toContainText("01 // Problem");
  });

  test("should render all sections visibly without elements stuck at opacity 0 under prefers-reduced-motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    for (const selector of ["#top", "#projects", "#about", "#services", "#contact", "footer"]) {
      const section = page.locator(selector);
      await expect(section).toBeVisible();
      await section.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      const opacity = await section.evaluate((el) =>
        parseFloat(window.getComputedStyle(el).opacity)
      );
      expect(opacity).toBeGreaterThan(0.95);
    }
  });
});
