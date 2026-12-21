"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createHash } = require("node:crypto");
const path = require("node:path");
const { chromium, firefox, webkit, expect } = require("@playwright/test");

const base = "http://127.0.0.1:" + (process.env.PORTFOLIO_TEST_PORT || "3000");
const routes = [
  "/services/backend-development",
  "/services/full-stack-development",
  "/services/website-development",
  "/services/frontend-engineering",
  "/services/database-applications",
  "/services/integration-automation",
  "/services/ai-integration",
  "/services/data-analytics-business-intelligence",
  "/services/statistical-predictive-analytics",
  "/services/gis-spatial-analysis",
  "/services/cloud-deployment",
  "/services/devops-automation",
  "/services/software-quality-assurance",
  "/services/software-maintenance",
  "/services/business-analysis",
  "/services/software-architecture-planning",
  "/services/technology-project-management",
  "/services/digital-transformation-consulting",
  "/services/technical-research",
  "/services/technology-prototyping",
  "/services/ict-tuition-grade-6-9",
  "/services/ol-ict-tuition",
  "/services/al-ict-tuition",
  "/services/programming-training",
  "/services/computer-literacy-training",
  "/services/quality-deployment-support",
  "/services/technical-analysis-planning",
];
const engines = { chromium, firefox, webkit };
const links = {
  email: "mailto:upethalaksiluni@gmail.com",
  phone: "tel:+94707458315",
  whatsapp: "https://wa.me/94707458315?s=t",
  github: "https://github.com/upethalaksiluni",
  linkedin: "https://www.linkedin.com/in/upetha-laksiluni/",
  researchgate: "https://www.researchgate.net/profile/Upetha-Laksiluni",
};

const scenarios = [
  { name: "mobile-dark", width: 390, height: 844, theme: "dark", js: true, mobile: true },
  { name: "small-mobile-light", width: 320, height: 800, theme: "light", js: true, mobile: true },
  { name: "desktop-light", width: 1440, height: 900, theme: "light", js: true },
  { name: "desktop-dark", width: 1440, height: 900, theme: "dark", js: true },
  { name: "mobile-no-js", width: 390, height: 844, theme: "dark", js: false, mobile: true },
];

const legacyRoutes = {
  "/services/quality-deployment-support": "/services/software-quality-assurance",
  "/services/technical-analysis-planning": "/services/business-analysis",
};

async function goto(page, route) {
  const response = await page.goto(base + route, { waitUntil: "domcontentloaded" });
  assert.ok(response, route + ": navigation response is missing");
  // A redirect can revisit a canonical document already held in the browser cache.
  assert.ok(
    [200, 304].includes(response.status()),
    route + ": unexpected HTTP status " + response.status(),
  );
  assert.equal(
    new URL(page.url()).pathname,
    legacyRoutes[route] ?? route,
    route + ": incorrect navigation destination",
  );
  await expect
    .poll(() => page.evaluate(() => !document.fonts || document.fonts.status === "loaded"), {
      timeout: 15000,
      message: route + ": waiting for fonts",
    })
    .toBe(true);
}

async function checkOverflow(page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
    .toBe(true);
}

async function service(page, route, mobile) {
  console.log("CHECK SERVICE:", route);
  await goto(page, route);
  const canonical = legacyRoutes[route] ?? route;
  const slug = canonical.split("/").pop();
  const detail = page.locator("[data-service-detail]");
  await expect(detail).toHaveAttribute("data-service-detail", slug);
  const hero = page.locator("[data-service-detail] > header");
  await expect(hero.locator("h1")).toBeVisible();
  await expect(hero.locator("[data-service-enquiry]")).toHaveAttribute(
    "href",
    /^mailto:upethalaksiluni@gmail\.com\?/,
  );
  await checkOverflow(page);
  if (mobile) {
    const metrics = await hero.locator("h1").evaluate((heading) => {
      const copy = heading.parentElement;
      const category = copy.firstElementChild.getBoundingClientRect();
      const title = heading.getBoundingClientRect();
      const parent = copy.getBoundingClientRect();
      return {
        columns: getComputedStyle(copy).gridTemplateColumns.split(/\s+/).length,
        titleWidth: title.width,
        copyWidth: parent.width,
        correctOrder: category.bottom <= title.top + 1,
      };
    });
    assert.equal(metrics.columns, 1, route + ": hero copy grid");
    assert.ok(metrics.correctOrder, route + ": category before title");
    assert.ok(metrics.titleWidth >= metrics.copyWidth - 2, route + ": full-width title");
  }
}

function expectedResumes() {
  const dir = path.join("public", "documents", "resumes");
  assert.ok(fs.existsSync(dir), "Resume directory is missing");
  const files = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name);
  const master = files.find((name) => /^Upetha_Laksiluni_Master_CV\.pdf$/i.test(name));
  const legacy = files.find((name) => /^Upetha Laksiluni\.pdf$/i.test(name));
  const general = master ?? legacy;
  assert.ok(general, "General CV is missing");
  const roles = files.filter((name) => {
    if (/^Upetha_Laksiluni_Master_CV\.pdf$/i.test(name)) return false;
    if (/^Upetha_Laksiluni_[A-Za-z0-9]+(?:[_-][A-Za-z0-9]+)*\.pdf$/i.test(name)) return true;
    const legacyRole = /^Upetha Laksiluni \(([^()]+)\)\.pdf$/i.exec(name);
    return Boolean(legacyRole?.[1]?.replace(/_/g, " ").trim());
  });
  return { general, names: [general, ...roles].sort() };
}

async function checkResume(page, checkFiles) {
  console.log("CHECK RESUME");
  await goto(page, "/resume");
  await expect(page.getByRole("heading", { level: 1, name: "Resume & CVs" })).toBeVisible();
  const expected = expectedResumes();
  const docs = page.locator("[data-resume-document]");
  const names = await docs.evaluateAll((items) =>
    items.map((item) => item.getAttribute("data-resume-document")).sort(),
  );
  assert.deepEqual(
    names,
    expected.names,
    "Published catalogue differs from current PDFs. Rebuild and restart if files changed.",
  );
  await expect(docs.first()).toHaveAttribute("data-resume-document", expected.general);
  await expect(page.locator("#general-cv-title")).toHaveText("General resume");
  for (const card of await docs.all()) {
    const name = await card.getAttribute("data-resume-document");
    const download = card.locator("a[download]");
    const href = "/documents/resumes/" + encodeURIComponent(name);
    await expect(download).toHaveAttribute("href", href);
    await expect(download).toHaveAttribute("download", name);
    await expect(card.locator('a[target="_blank"]')).toHaveAttribute("href", href);
    if (checkFiles) {
      const response = await page.request.get(base + href);
      assert.equal(response.status(), 200, name);
      assert.match(response.headers()["content-type"], /^application\/pdf/i);
      const body = await response.body();
      assert.equal(body.subarray(0, 5).toString("ascii"), "%PDF-");
      const local = fs.readFileSync(path.join("public", "documents", "resumes", name));
      assert.equal(
        createHash("sha256").update(body).digest("hex"),
        createHash("sha256").update(local).digest("hex"),
        name + ": served PDF differs from local file",
      );
      await response.dispose();
    }
  }
  await checkOverflow(page);
  return names.length;
}

async function checkContact(page) {
  console.log("CHECK CONTACT");
  // Start at the resume page, so this also exercises cross-route fragment navigation.
  const contactNav = page.locator('footer nav a[href="/#contact"]');
  await expect(contactNav).toBeVisible();
  await contactNav.click();
  await expect(page).toHaveURL(/\/#contact$/);
  const contact = page.locator("#contact");
  await expect(contact).toBeVisible();
  await expect(contact.getByRole("heading", { name: "Contact", exact: true })).toBeVisible();
  await expect(contact).toBeInViewport();
  for (const scope of [contact, page.locator(".footer-connect")]) {
    await expect(scope.locator("[data-contact-method]")).toHaveCount(6);
    for (const [id, url] of Object.entries(links)) {
      const link = scope.locator(`[data-contact-method="${id}"]`);
      await expect(link).toHaveAttribute("href", url);
      if (url.startsWith("https://")) {
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      }
    }
  }
  await checkOverflow(page);
}

let watchdog;

function startWatchdog(label, milliseconds) {
  clearTimeout(watchdog);

  watchdog = setTimeout(() => {
    console.error("WATCHDOG TIMEOUT:", label);
    process.exit(1);
  }, milliseconds);
}

function stopWatchdog() {
  clearTimeout(watchdog);
}

async function main() {
  assert.equal(routes.length, 27, "25 service pages and 2 legacy routes expected in current build");
  let passed = 0;
  for (const [engine, launcher] of Object.entries(engines)) {
    console.log("START BROWSER:", engine);
    startWatchdog(engine + " launch", 60000);
    const browser = await launcher.launch({
      headless: true,
      timeout: 30000,
    });
    try {
      for (const scenario of scenarios) {
        console.log("START SCENARIO:", engine, scenario.name);

        startWatchdog(
          engine + " " + scenario.name,
          scenario.js && scenario.mobile ? 240000 : 90000,
        );
        const context = await browser.newContext({
          viewport: { width: scenario.width, height: scenario.height },
          colorScheme: scenario.theme,
          javaScriptEnabled: scenario.js,
          reducedMotion: "reduce",
        });
        try {
          if (scenario.js) {
            await context.addInitScript((theme) => {
              localStorage.setItem("upetha-portfolio-theme", theme);
            }, scenario.theme);
          }
          const page = await context.newPage();
          page.setDefaultTimeout(15000);
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          page.on("crash", () => errors.push("Page crashed"));

          // Test all generated service detail URLs in both narrow mobile sizes.
          const serviceRoutes =
            scenario.js && scenario.mobile ? routes : ["/services/backend-development"];
          for (const route of serviceRoutes) await service(page, route, scenario.mobile);
          const resumeCount = await checkResume(page, scenario.name === "mobile-dark");
          await checkContact(page);
          assert.deepEqual(errors, []);
          console.log(
            "PASS:",
            engine,
            scenario.name,
            serviceRoutes.length + " service routes, " + resumeCount + " CVs and contact",
          );
          passed++;
        } finally {
          console.log("CLOSE CONTEXT:", engine, scenario.name);
          await context.close();
          stopWatchdog();
        }
      }
    } finally {
      console.log("CLOSE BROWSER:", engine);
      startWatchdog(engine + " close", 60000);
      await browser.close();
      stopWatchdog();
    }
  }
  assert.equal(passed, 15);
  console.log("BROWSER ACCEPTANCE PASSED: " + passed + "/15");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
