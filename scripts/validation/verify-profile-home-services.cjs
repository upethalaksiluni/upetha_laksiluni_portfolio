const assert = require("node:assert/strict");
const { chromium, firefox, webkit, expect } = require("@playwright/test");

const base = "http://127.0.0.1:" + Number(process.env.PORTFOLIO_TEST_PORT || 3000);
const scenarios = [
  ["desktop-dark", 1440, 900, "dark", true],
  ["desktop-light", 1440, 900, "light", true],
  ["mobile-dark", 390, 844, "dark", true],
  ["small-mobile-light", 320, 760, "light", true],
  ["mobile-no-js", 390, 844, "dark", false],
];
const categories = {
  "software-engineering": "software-workspace",
  "ai-data": "ai-business-integration",
  "cloud-quality": "cloud-deployment",
  "business-consulting": "business-analysis",
  "research-innovation": "research-workspace",
  "education-training": "ict-learning-lab",
};

async function navigate(page, route) {
  console.log("CHECK:", route);
  const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.ok(response && [200, 304].includes(response.status()), "Unexpected HTTP status: " + route);
  await expect(page.locator("main#main-content")).toBeVisible();
}

async function imageLoaded(image, source) {
  await expect(image).toHaveCount(1);
  await image.scrollIntoViewIfNeeded();
  const src = await image.getAttribute("src");
  assert.ok(decodeURIComponent(src || "").includes(source), "Incorrect image: " + source);
  await expect
    .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0), {
      timeout: 15000,
      message: "Image did not load: " + source,
    })
    .toBe(true);
}

async function portrait(page, placement) {
  const mark = page.locator('[data-profile-portrait="' + placement + '"]');
  await imageLoaded(mark.locator("img"), "/images/profile/upetha.png");
  assert.equal((await mark.textContent()).trim(), "", "Initials remain in " + placement);
}

async function overflow(page, route) {
  const bounds = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  assert.ok(
    bounds.scroll <= bounds.client + 2,
    route + ": horizontal overflow " + JSON.stringify(bounds),
  );
}

async function home(page) {
  await navigate(page, "/");
  await portrait(page, "about");
  const section = page.locator("#home-services");
  await expect(section).toBeVisible();
  await expect(section.locator("[data-home-service-visual]")).toHaveCount(0);
  await expect(section.locator("[data-home-service-category]")).toHaveCount(6);
  const urls = [];
  for (const [id, filename] of Object.entries(categories)) {
    const card = section.locator('[data-home-service-category="' + id + '"]');
    await expect(card.getByRole("heading", { level: 3 })).toBeVisible();
    await imageLoaded(card.locator("img"), "/images/services/optimized/" + filename + ".jpg");
    for (const href of await card
      .locator("ul a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")))) {
      assert.match(href, /^\/services\/[a-z0-9-]+$/);
      urls.push(href);
    }
  }
  assert.ok(urls.length >= 12, "Missing featured service links");
  assert.equal(new Set(urls).size, urls.length, "Repeated service links");
  await expect(section.locator('a[href="/services"]')).toBeVisible();
  await expect(section.locator('a[href="/#contact"]')).toBeVisible();
  await portrait(page, "footer");
  await overflow(page, "/");
  // HTTP-check every featured link without destroying the current page.
  for (const href of urls) {
    const response = await page.request.get(base + href, { timeout: 15000 });
    try {
      assert.equal(response.status(), 200, "Broken service link: " + href);
    } finally {
      await response.dispose();
    }
  }
}

async function main() {
  let passed = 0;
  for (const [engine, launcher] of Object.entries({ chromium, firefox, webkit })) {
    console.log("START BROWSER:", engine);
    const browser = await launcher.launch({ headless: true, timeout: 30000 });
    try {
      for (const [name, width, height, theme, js] of scenarios) {
        console.log("START SCENARIO:", engine, name);
        const watchdog = setTimeout(() => {
          console.error("WATCHDOG TIMEOUT:", engine, name);
          process.exit(1);
        }, 180000);
        let context;
        try {
          context = await browser.newContext({
            viewport: { width, height },
            colorScheme: theme,
            reducedMotion: "reduce",
            javaScriptEnabled: js,
          });
          if (js)
            await context.addInitScript((theme) => {
              localStorage.setItem("upetha-portfolio-theme", theme);
              sessionStorage.setItem("upetha-portfolio-globe-intro-v1", "completed");
            }, theme);
          const page = await context.newPage();
          page.setDefaultTimeout(15000);
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          await home(page);
          if (js) await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
          await navigate(page, "/about");
          await portrait(page, "about");
          await portrait(page, "footer");
          await overflow(page, "/about");
          await navigate(page, "/resume");
          await portrait(page, "resume");
          await expect(page.locator("[data-resume-document]")).toHaveCount(19);
          await expect(page.locator("[data-resume-document] a[download]")).toHaveCount(19);
          await portrait(page, "footer");
          await overflow(page, "/resume");
          await navigate(page, "/privacy");
          await portrait(page, "footer");
          await overflow(page, "/privacy");
          assert.deepEqual(errors, [], "Unexpected browser errors");
          passed++;
          console.log("PASS:", engine, name);
        } finally {
          if (context) await context.close();
          clearTimeout(watchdog);
        }
      }
    } finally {
      await browser.close();
    }
  }
  assert.equal(passed, 15);
  console.log("BATCH 39.1 R2 BROWSER ACCEPTANCE PASSED: 15/15");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
