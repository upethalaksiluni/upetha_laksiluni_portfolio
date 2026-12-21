"use strict";

const slugs = [
  "backend-development",
  "full-stack-development",
  "website-development",
  "frontend-engineering",
  "database-applications",
  "integration-automation",
  "ai-integration",
  "data-analytics-business-intelligence",
  "statistical-predictive-analytics",
  "gis-spatial-analysis",
  "cloud-deployment",
  "devops-automation",
  "software-quality-assurance",
  "software-maintenance",
  "business-analysis",
  "software-architecture-planning",
  "technology-project-management",
  "digital-transformation-consulting",
  "technical-research",
  "technology-prototyping",
  "ict-tuition-grade-6-9",
  "ol-ict-tuition",
  "al-ict-tuition",
  "programming-training",
  "computer-literacy-training",
];

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { expect } = require("@playwright/test");
const {
  launchValidationBrowser,
  observePageHealth,
  resolveBaseURL,
} = require("./browser-runtime.cjs");

const scenarios = [
  { name: "desktop-light", width: 1440, height: 900, theme: "light", js: true, motion: "reduce" },
  {
    name: "desktop-dark",
    width: 1440,
    height: 900,
    theme: "dark",
    js: true,
    motion: "no-preference",
  },
  { name: "tablet-light", width: 768, height: 1024, theme: "light", js: true, motion: "reduce" },
  { name: "tablet-dark", width: 768, height: 1024, theme: "dark", js: true, motion: "reduce" },
  { name: "mobile-light", width: 390, height: 844, theme: "light", js: true, motion: "reduce" },
  { name: "mobile-dark", width: 390, height: 844, theme: "dark", js: true, motion: "reduce" },
  { name: "mobile-no-js", width: 390, height: 844, theme: "dark", js: false, motion: "reduce" },
];

async function overflow(page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
    .toBe(true);
}

async function images(page, scope) {
  const list = page.locator(scope + " img");
  assert.ok((await list.count()) > 0);
  for (const img of await list.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((element) => element.complete && element.naturalWidth > 0))
      .toBe(true);
    assert.ok(await img.getAttribute("alt"));
    const delivery = new URL(await img.getAttribute("src"), "http://127.0.0.1:3000");
    assert.equal(delivery.origin, "http://127.0.0.1:3000");
    assert.equal(delivery.pathname, "/_next/image");
    assert.match(
      delivery.searchParams.get("url") || "",
      /^\/images\/services\/optimized\/[a-z-]+\.jpg$/,
    );
    assert.ok(Number(delivery.searchParams.get("w")) > 0, "Missing responsive image width");
    assert.ok(await img.getAttribute("srcset"), "Missing responsive image candidates");
  }
}

async function layout(page, name, scenario) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const root = page.locator(name === "services" ? "[data-services-page]" : "[data-service-detail]");
  const primary = root.locator("header .button-primary").first();
  await expect
    .poll(
      async () => {
        const box = await primary.boundingBox();
        return !!box && box.y >= 0 && box.y + box.height <= scenario.height + 1;
      },
      { message: name + ": primary enquiry or catalogue action in the first viewport" },
    )
    .toBe(true);

  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  if (name === "services" && scenario.width === 390) {
    const thumbnail = root.locator("[data-service-card] [data-service-visual='card']").first();
    const box = await thumbnail.boundingBox();
    assert.ok(box && box.width <= 112, "Expected compact mobile service thumbnail");
  }
  if (name === "services" && process.env.PORTFOLIO_TEST_BROWSER === "chromium") {
    if (scenario.js && scenario.width === 390) {
      assert.ok(height < 23500, "Mobile catalogue exceeds compact layout height budget: " + height);
    }
    if (scenario.js && scenario.width === 1440) {
      assert.ok(
        height < 14150,
        "Desktop catalogue did not improve on the reviewed baseline: " + height,
      );
    }
  }
  console.log("LAYOUT:", name, scenario.name, "height=" + height, "primary-action-visible");
}

async function capture(page, name, scenario) {
  if (
    process.env.PORTFOLIO_TEST_BROWSER !== "chromium" ||
    !scenario.js ||
    !process.env.PORTFOLIO_SCREENSHOT_DIR
  )
    return;
  if (name !== "services" && !["desktop-dark", "mobile-light"].includes(scenario.name)) return;
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.screenshot({
    path: path.join(process.env.PORTFOLIO_SCREENSHOT_DIR, `${name}-${scenario.name}.png`),
    fullPage: true,
    animations: "disabled",
  });
}

async function main() {
  const base = resolveBaseURL();
  const browser = await launchValidationBrowser();
  let passed = 0;
  if (process.env.PORTFOLIO_SCREENSHOT_DIR)
    fs.mkdirSync(process.env.PORTFOLIO_SCREENSHOT_DIR, { recursive: true });
  try {
    for (const scenario of scenarios) {
      const context = await browser.newContext({
        viewport: { width: scenario.width, height: scenario.height },
        colorScheme: scenario.theme,
        javaScriptEnabled: scenario.js,
        reducedMotion: scenario.motion,
      });
      try {
        const page = await context.newPage();
        const health = observePageHealth(page);
        page.setDefaultTimeout(15000);
        const directoryResponse = await page.goto(base + "/services");
        assert.equal(directoryResponse?.status(), 200);
        if (scenario.js) {
          await page
            .getByRole("group", { name: "Colour theme preference" })
            .getByRole("button", {
              name: scenario.theme === "dark" ? "Dark" : "Light",
              exact: true,
            })
            .click();
          await expect(page.locator("html")).toHaveAttribute("data-theme", scenario.theme);
          await expect(page.locator("html")).toHaveAttribute(
            "data-motion",
            scenario.motion === "reduce" ? "reduced" : "full",
          );
        }
        const directory = page.locator("[data-services-page]");
        await expect(directory).toBeVisible();
        await expect(directory.locator("[data-service-card]")).toHaveCount(25);
        await expect(directory.locator("[data-service-category]")).toHaveCount(6);
        await expect(
          directory.getByRole("link", { name: "ICT classes", exact: true }),
        ).toHaveAttribute("href", "#ict-education");
        await expect(directory.getByRole("link", { name: "Back to service filters" })).toHaveCount(
          6,
        );
        for (const slug of slugs) {
          const card = directory.locator(`[data-service-card="${slug}"]`);
          await expect(card.locator("a")).toHaveAttribute("href", `/services/${slug}`);
        }
        if (scenario.js) {
          const explorer = directory.locator("[data-service-explorer]");
          await explorer.getByRole("button", { name: "ICT education", exact: true }).click();
          await expect(explorer.locator("[data-service-card]")).toHaveCount(5);
          await explorer.getByRole("searchbox").fill("logic gates");
          await expect(explorer.locator("[data-service-card]")).toHaveCount(1);
          await explorer.getByRole("searchbox").fill("not-a-service-451165");
          await expect(explorer.getByText("No matching services")).toBeVisible();
          await explorer.getByRole("button", { name: "Reset filters" }).click();
          await expect(explorer.locator("[data-service-card]")).toHaveCount(25);
          const form = directory.locator("[data-service-enquiry-form]");
          await form.getByLabel("Enquiry type").selectOption("ICT education / training");
          await expect(form.getByLabel("Required service").locator("option")).toHaveCount(6);
          await form.getByLabel("Full name").fill("Example");
          await form.getByLabel("Email address").fill("example@example.test");
          await form.getByLabel("Additional requirements").fill("Learning objectives");
          await form.getByRole("button", { name: "Prepare email draft" }).click();
          await expect(form.locator("[data-enquiry-draft]")).toHaveAttribute(
            "href",
            /^mailto:upethalaksiluni@gmail\.com\?/,
          );
          await form.getByLabel("Additional requirements").fill("");
          await expect(form.locator("[data-enquiry-draft]")).toHaveCount(0);
          // Do not capture the synthetic test enquiry in visual screenshots.
          await form.getByLabel("Full name").fill("");
          await form.getByLabel("Email address").fill("");
          await form.getByLabel("Enquiry type").selectOption("Software / technical project");
          await expect(form.getByLabel("Full name")).toHaveValue("");
          await expect(form.getByLabel("Email address")).toHaveValue("");
          await expect(form.getByLabel("Required service")).toHaveValue("");
        } else {
          await expect(
            directory.getByRole("link", { name: "Email me about a service" }),
          ).toBeVisible();
          await expect(directory.locator("[data-service-enquiry-form]")).toHaveCount(0);
        }
        await images(page, "[data-services-page]");
        if (scenario.js && scenario.motion === "no-preference") {
          await expect(directory.locator("[data-service-card]").first()).toHaveAttribute(
            "data-service-revealed",
            "true",
          );
        } else {
          await expect(directory.locator("[data-service-revealed]")).toHaveCount(0);
        }
        await overflow(page);
        await layout(page, "services", scenario);
        await capture(page, "services", scenario);
        passed++;
        console.log("PASS: services", scenario.name);

        for (const slug of slugs) {
          const response = await page.goto(base + "/services/" + slug);
          assert.equal(response?.status(), 200);
          const detail = page.locator(`[data-service-detail="${slug}"]`);
          await expect(detail).toBeVisible();
          await expect(detail.locator("h1")).toHaveCount(1);
          await expect(detail.locator("[data-service-enquiry]")).toHaveAttribute(
            "href",
            /^mailto:upethalaksiluni@gmail\.com\?/,
          );
          await expect(detail.getByRole("link", { name: "Back to services" })).toHaveAttribute(
            "href",
            "/services",
          );
          await expect(detail.locator("#capabilities")).toBeVisible();
          await expect(detail.locator("#deliverables")).toBeVisible();
          await expect(detail.locator("#limitations")).toBeVisible();
          const faq = detail.locator("#faqs details").first();
          await faq.locator("summary").click();
          await expect.poll(() => faq.evaluate((element) => element.open)).toBe(true);
          await faq.locator("summary").click();
          await images(page, "[data-service-detail]");
          await overflow(page);
          await layout(page, slug, scenario);
          await capture(page, slug, scenario);
          health.assertHealthy();
          passed++;
          console.log("PASS:", slug, scenario.name);
        }
        health.assertHealthy();
      } finally {
        await context.close();
      }
    }
    const page = await browser.newPage();
    try {
      for (const [source, target] of [
        ["quality-deployment-support", "software-quality-assurance"],
        ["technical-analysis-planning", "business-analysis"],
      ]) {
        await page.goto(base + "/services/" + source);
        await expect(page).toHaveURL(base + "/services/" + target);
        await expect(page.locator(`[data-service-detail="${target}"]`)).toBeVisible();
      }
      const unknown = await page.goto(base + "/services/not-a-real-service");
      assert.equal(unknown?.status(), 404);
      console.log("Legacy redirects and unknown route passed");
    } finally {
      await page.close();
    }
  } finally {
    await browser.close();
  }
  assert.equal(passed, 26 * scenarios.length);
  console.log("SERVICES PAGE SCENARIOS PASSED:", passed);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
