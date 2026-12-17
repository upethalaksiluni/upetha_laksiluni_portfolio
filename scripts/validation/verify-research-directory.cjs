"use strict";

const assert = require("node:assert/strict");
const { expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const {
  launchValidationBrowser,
  observePageHealth,
  resolveBaseURL,
} = require("./browser-runtime.cjs");

const slugs = [
  "wearable-ballistic-protection",
  "decoy-stego-cryptography",
  "ar-ai-residential-planning",
];

async function verifyHttp(baseUrl) {
  for (const route of ["/research", ...slugs.map((slug) => "/research/" + slug)]) {
    const response = await fetch(baseUrl + route, {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 200, route);
    const body = await response.text();
    assert.ok(!body.includes("No research studies published yet"), route);
    console.log("PASS: GET " + route + " | HTTP 200");
  }
  for (const route of [
    "/research/unknown-research",
    "/research/WEARABLE-BALLISTIC-PROTECTION",
    "/research/wearable-ballistic-protection%2Fhidden",
    "/research/wearable-ballistic-protection/extra",
  ]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await fetch(baseUrl + route, {
        method,
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      assert.ok([400, 404].includes(response.status), method + " " + route);
      console.log("PASS: " + method + " " + route + " | HTTP " + response.status);
    }
  }
}

async function verifyLayout(page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
    .toBe(true);
}

async function verifyImages(region) {
  const images = region.locator("img");
  for (let index = 0; index < (await images.count()); index += 1) {
    const image = images.nth(index);
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0))
      .toBe(true);
    await expect(image).toHaveAttribute("alt", /\S/u);
  }
}

async function verifyScenario(browser, baseUrl, viewport, colorScheme, javaScriptEnabled) {
  const context = await browser.newContext({
    viewport,
    colorScheme,
    javaScriptEnabled,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(15000);
    const health = observePageHealth(page);
    const directoryResponse = await page.goto(baseUrl + "/research");
    assert.equal(directoryResponse?.status(), 200);
    await expect(page.locator("[data-research-card]")).toHaveCount(3);
    if (javaScriptEnabled) {
      const theme = page.getByRole("group", { name: "Colour theme preference" });
      const button = theme.getByRole("button", {
        name: colorScheme === "dark" ? "Dark" : "Light",
        exact: true,
      });
      await button.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
    }
    await verifyLayout(page);
    for (const slug of slugs) {
      const card = page.locator('[data-research-card="' + slug + '"]');
      await expect(card).toBeVisible();
      await expect(card.locator("[data-research-detail-link]")).toHaveAttribute(
        "href",
        "/research/" + slug,
      );
      await verifyImages(card);
    }
    if (javaScriptEnabled && [390, 1440].includes(viewport.width)) {
      const axe = await new AxeBuilder({ page })
        .include("[data-research-card]")
        .withRules([
          "image-alt",
          "link-name",
          "button-name",
          "aria-allowed-attr",
          "aria-valid-attr",
          "aria-valid-attr-value",
          "heading-order",
        ])
        .analyze();
      assert.equal(axe.violations.length, 0, JSON.stringify(axe.violations));
      console.log("PASS: scoped directory accessibility scan");
    }
    for (const slug of slugs) {
      const response = await page.goto(baseUrl + "/research/" + slug);
      assert.equal(response?.status(), 200);
      const detail = page.locator('[data-research-detail="' + slug + '"]');
      await expect(detail).toBeVisible();
      await verifyImages(detail);
      await verifyLayout(page);
    }
    health.assertHealthy();
    console.log(
      "PASS: " +
        viewport.width +
        "x" +
        viewport.height +
        " / " +
        colorScheme +
        " / JS " +
        (javaScriptEnabled ? "enabled" : "disabled"),
    );
  } finally {
    await context.close();
  }
}

async function main() {
  const baseUrl = resolveBaseURL();
  await verifyHttp(baseUrl);
  const browser = await launchValidationBrowser();
  try {
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 844, height: 390 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ]) {
      for (const theme of ["light", "dark"]) {
        await verifyScenario(browser, baseUrl, viewport, theme, true);
      }
    }
    await verifyScenario(browser, baseUrl, { width: 390, height: 844 }, "dark", false);
  } finally {
    await browser.close();
  }
  console.log("POPULATED RESEARCH DIRECTORY ACCEPTANCE PASSED");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
