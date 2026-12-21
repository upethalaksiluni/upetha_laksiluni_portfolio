const assert = require("node:assert/strict");
const { chromium, firefox, webkit, expect } = require("@playwright/test");
const port = Number(process.env.PORTFOLIO_TEST_PORT || 3000);
const base = "http://127.0.0.1:" + port;
const scenarios = [
  { name: "desktop-dark", width: 1440, height: 900, theme: "dark", js: true },
  { name: "desktop-light", width: 1440, height: 900, theme: "light", js: true },
  { name: "mobile-dark", width: 390, height: 844, theme: "dark", js: true },
  { name: "small-mobile-light", width: 320, height: 760, theme: "light", js: true },
  { name: "mobile-no-js", width: 390, height: 844, theme: "dark", js: false },
];
const contributionIds = [
  "corporate-web-platforms",
  "public-sector-platforms",
  "hospitality-websites",
  "point-of-sale-systems",
  "cloud-applications",
  "mobile-applications",
];
const contacts = {
  email: "mailto:upethalaksiluni@gmail.com",
  phone: "tel:+94707458315",
  whatsapp: "https://wa.me/94707458315?s=t",
  github: "https://github.com/upethalaksiluni",
  linkedin: "https://www.linkedin.com/in/upetha-laksiluni/",
  researchgate: "https://www.researchgate.net/profile/Upetha-Laksiluni",
};
async function navigate(page, route) {
  console.log("CHECK:", route);
  const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.ok(response && [200, 304].includes(response.status()), route + ": unexpected status");
  await expect(page.locator("main#main-content")).toBeVisible();
}
async function overflow(page, route) {
  const bounds = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  assert.ok(
    bounds.scrollWidth <= bounds.width + 2,
    route + ": horizontal overflow " + JSON.stringify(bounds),
  );
}
async function footer(page) {
  for (const href of ["/resume", "/privacy", "/contributions", "/#contact"]) {
    await expect(page.locator('footer nav a[href="' + href + '"]')).toHaveCount(1);
  }
  for (const [id, href] of Object.entries(contacts)) {
    await expect(page.locator('footer [data-contact-method="' + id + '"]')).toHaveAttribute(
      "href",
      href,
    );
  }
}
async function home(page, scenario) {
  await navigate(page, "/");
  if (scenario.js) await expect(page.locator("html")).toHaveAttribute("data-theme", scenario.theme);
  await expect(
    page.getByRole("heading", { name: "Professional portfolio", exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-home-overview-card]")).toHaveCount(6);
  await expect(page.locator("[data-home-project]")).toHaveCount(3);
  await expect(page.locator("[data-home-research]")).toHaveCount(3);
  await expect(page.locator("#home-services")).toBeVisible();
  await expect(page.getByText("Temporary development preview", { exact: false })).toHaveCount(0);
  for (const [id, href] of Object.entries(contacts)) {
    await expect(page.locator('#contact [data-contact-method="' + id + '"]')).toHaveAttribute(
      "href",
      href,
    );
  }
  const visual = page.locator("[data-contact-visual] img");
  await visual.scrollIntoViewIfNeeded();
  await expect
    .poll(() => visual.evaluate((img) => img.complete && img.naturalWidth > 0), {
      timeout: 15000,
      message: "Contact image did not load",
    })
    .toBe(true);
  await footer(page);
  await overflow(page, "/");
}
async function contributions(page, scenario) {
  await navigate(page, "/contributions");
  const cards = page.locator("[data-contribution-card]");
  await expect(cards).toHaveCount(6);
  assert.deepEqual(
    await cards.evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-contribution-card")),
    ),
    contributionIds,
  );
  if (scenario.js) {
    await page.locator('[data-contribution-filter="cloud"]').click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveAttribute("data-contribution-card", "cloud-applications");
    await page.locator('[data-contribution-filter="all"]').click();
    await expect(cards).toHaveCount(6);
  }
  await overflow(page, "/contributions");
}
async function privacy(page) {
  await navigate(page, "/privacy");
  await expect(page.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
  await expect(page.locator("[data-privacy-page]")).toContainText("email draft");
  await expect(page.locator("[data-privacy-page]")).toContainText("upetha-portfolio-theme");
  await expect(page.locator('[data-privacy-page] a[href="' + contacts.email + '"]')).toHaveCount(1);
  await footer(page);
  await overflow(page, "/privacy");
}
async function main() {
  let passed = 0;
  for (const [name, launcher] of Object.entries({ chromium, firefox, webkit })) {
    console.log("START BROWSER:", name);
    const browser = await launcher.launch({ headless: true, timeout: 30000 });
    try {
      for (const scenario of scenarios) {
        const watchdog = setTimeout(() => {
          console.error("WATCHDOG TIMEOUT:", name, scenario.name);
          process.exit(1);
        }, 120000);
        let context;
        try {
          console.log("START SCENARIO:", name, scenario.name);
          context = await browser.newContext({
            viewport: { width: scenario.width, height: scenario.height },
            colorScheme: scenario.theme,
            reducedMotion: "reduce",
            javaScriptEnabled: scenario.js,
          });
          if (scenario.js) {
            await context.addInitScript((theme) => {
              localStorage.setItem("upetha-portfolio-theme", theme);
              sessionStorage.setItem("upetha-portfolio-globe-intro-v1", "completed");
            }, scenario.theme);
          }
          const page = await context.newPage();
          page.setDefaultTimeout(15000);
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          await home(page, scenario);
          await contributions(page, scenario);
          await privacy(page);
          assert.deepEqual(errors, [], "Unexpected page errors");
          passed++;
          console.log("PASS:", name, scenario.name);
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
  console.log("BATCH 38 BROWSER ACCEPTANCE PASSED: 15/15");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
