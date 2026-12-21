"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, firefox, webkit, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");

const origin = "http://127.0.0.1:" + (process.env.PORTFOLIO_TEST_PORT || "3000");
const output = process.env.PORTFOLIO_BALANCE_OUTPUT;
assert.ok(output, "Set PORTFOLIO_BALANCE_OUTPUT.");
fs.mkdirSync(output, { recursive: true });

const routes = Object.keys(
  JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8")).routes,
)
  .filter(
    (route) =>
      route.startsWith("/") &&
      !/^\/(?:_|404$|500$|api\/)/.test(route) &&
      !["/robots.txt", "/sitemap.xml"].includes(route),
  )
  .sort();
assert.equal(routes.length, 52, "Unexpected production route inventory");
const primary = routes.filter((route) => route === "/" || route.split("/").length === 2);
const assets = {
  "/experience": ["experience", "experience_page1.png"],
  "/skills": ["skills", "skill_page1.jpg"],
  "/research": ["research", "research_page1.png"],
  "/education": ["education", "education_page1.png"],
};
const alias = {
  "/services/quality-deployment-support": "/services/software-quality-assurance",
  "/services/technical-analysis-planning": "/services/business-analysis",
};
const records = [];
const failures = [];

async function visit(page, route) {
  const response = await page.goto(origin + route, {
    waitUntil: "domcontentloaded",
    timeout: 25000,
  });
  assert.ok(response?.ok(), "HTTP response failed: " + route);
  assert.equal(new URL(page.url()).pathname, alias[route] || route, "Unexpected destination");
  await page.locator("main#main-content h1").waitFor({ state: "visible", timeout: 10000 });
}

async function validate(page, route, folder) {
  await visit(page, route);
  // Scroll images into the viewport for genuine decoding, then reset.
  if (assets[route]) {
    const [name, filename] = assets[route];
    const image = page.locator(`[data-page-illustration="${name}"] img`);
    await expect(image).toHaveCount(1);
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0))
      .toBe(true);
    assert.ok(decodeURIComponent(await image.getAttribute("src")).includes(filename));
  }
  await expect(page.locator('[data-profile-portrait="footer"]')).toBeVisible();
  if (route === "/") {
    await expect(page.locator("[data-home-service-visual]")).toHaveCount(0);
    await expect(page.locator("[data-home-service-category]")).toHaveCount(6);
  }
  if (route === "/about") {
    await expect(page.locator("[data-about-engineering-signal]")).toBeVisible();
    const portrait = await page.locator('[data-profile-portrait="about"]').boundingBox();
    assert.ok(portrait && portrait.height >= 119, "About portrait height was not increased");
  }
  if (route === "/resume") {
    const portrait = await page.locator('[data-profile-portrait="resume"]').boundingBox();
    assert.ok(portrait && portrait.height >= 199, "Resume portrait height was not increased");
  }
  if (route === "/education") {
    await expect(page.getByText("Completed · Graduation pending")).toBeVisible();
    await expect(page.locator("[data-education-learning]:visible")).toHaveCount(2);
  }
  if (route === "/github") {
    await expect(page.locator("[data-repository-id]:visible")).toHaveCount(6);
  }

  const geometry = await page.evaluate(() => {
    const rect = (element) => {
      const { x, y, width, height, right } = element.getBoundingClientRect();
      return { x, y, width, height, right };
    };
    const grids = [...document.querySelectorAll("[data-balanced-grid]")].flatMap((grid) => {
      const bounds = rect(grid);
      if (!bounds.width || !bounds.height) return [];
      const items = [...grid.children]
        .map(rect)
        .filter((item) => item.width > 0 && item.height > 0);
      return [
        {
          kind: grid.getAttribute("data-balanced-grid"),
          repository: Boolean(grid.querySelector(":scope > [data-repository-id]")),
          learning: Boolean(grid.querySelector(":scope > [data-education-learning]")),
          bounds,
          items,
        },
      ];
    });
    return {
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      grids,
      footer: rect(document.querySelector('[data-profile-portrait="footer"]')),
    };
  });
  assert.ok(geometry.scroll <= geometry.viewport + 2, "Document horizontal overflow");
  assert.ok(geometry.footer.height >= 79, "Footer portrait did not increase in height");
  for (const grid of geometry.grids) {
    const rows = [];
    for (const item of grid.items) {
      const row = rows.find((group) => Math.abs(group[0].y - item.y) < 3);
      if (row) row.push(item);
      else rows.push([item]);
    }
    const first = grid.items[0];
    if (grid.repository && grid.bounds.width >= 896 && grid.items.length === 6) {
      assert.equal(rows.length, 2, "Repository carousel must have two rows");
      assert.ok(
        rows.every((row) => row.length === 3),
        "Repository carousel must have three columns",
      );
    }
    if (grid.learning && grid.bounds.width >= 608 && grid.items.length === 2) {
      assert.equal(rows.length, 1, "Education carousel should show two side-by-side cards");
    }
    for (const row of rows) {
      const left = Math.min(...row.map((item) => item.x));
      const right = Math.max(...row.map((item) => item.right));
      assert.ok(
        Math.abs(left - grid.bounds.x - (grid.bounds.right - right)) <= 3,
        grid.kind + ": incomplete row is not centered",
      );
      for (const item of row) {
        assert.ok(Math.abs(item.width - first.width) <= 3, grid.kind + ": card width mismatch");
        assert.ok(Math.abs(item.height - row[0].height) <= 3, grid.kind + ": card height mismatch");
      }
    }
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  if (primary.includes(route)) {
    await page.screenshot({
      path: path.join(folder, (route === "/" ? "home" : route.slice(1)) + ".jpg"),
      fullPage: true,
      type: "jpeg",
      quality: 70,
      timeout: 20000,
      animations: "disabled",
    });
  }
  return geometry;
}

async function testPlayback(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  await context.addInitScript(() => {
    localStorage.setItem("upetha-portfolio-animation", "system");
  });
  const page = await context.newPage();
  try {
    await visit(page, "/github");
    const carousel = page.locator("[data-github-inventory]");
    const cards = carousel.locator("[data-repository-id]");
    const first = await cards.first().getAttribute("data-repository-id");
    await page.mouse.move(5, 5);
    await expect(cards.first()).not.toHaveAttribute("data-repository-id", first, {
      timeout: 11500,
    });
    await carousel.scrollIntoViewIfNeeded();
    await carousel.hover();
    const held = await cards.first().getAttribute("data-repository-id");
    await page.waitForTimeout(9500);
    await expect(cards.first()).toHaveAttribute("data-repository-id", held);
    await carousel.getByRole("button", { name: "Pause autoplay" }).click();
    await carousel.getByRole("button", { name: "Next page" }).click();
    await expect(cards.first()).not.toHaveAttribute("data-repository-id", held);
    await carousel.getByRole("button", { name: "Previous page" }).click();
    await expect(cards.first()).toHaveAttribute("data-repository-id", held);
    await visit(page, "/education");
    const education = page.locator("[data-education-carousel]");
    const before = await education
      .locator("[data-education-learning]")
      .first()
      .getAttribute("data-education-learning");
    await education.getByRole("button", { name: "Next page" }).click();
    await expect(education.locator("[data-education-learning]").first()).not.toHaveAttribute(
      "data-education-learning",
      before,
    );
    await education.getByRole("button", { name: "Previous page" }).click();
    await expect(education.locator("[data-education-learning]").first()).toHaveAttribute(
      "data-education-learning",
      before,
    );
  } finally {
    await context.close();
  }
}

async function main() {
  const scenarios = [
    ["chromium", chromium, "wide-dark", 1920, 1080, "dark", routes, true],
    ["chromium", chromium, "desktop-light", 1440, 900, "light", primary, true],
    ["chromium", chromium, "tablet-light", 768, 1024, "light", primary, true],
    ["chromium", chromium, "small-mobile-light", 320, 760, "light", routes, true],
    ["firefox", firefox, "desktop-dark", 1440, 900, "dark", primary, true],
    ["webkit", webkit, "mobile-dark", 390, 844, "dark", primary, true],
    ["firefox", firefox, "mobile-no-js", 390, 844, "light", ["/", "/education", "/github"], false],
  ];
  for (const [
    engineName,
    engine,
    scenario,
    width,
    height,
    colorScheme,
    selected,
    javascriptEnabled,
  ] of scenarios) {
    const browser = await engine.launch({ headless: true });
    try {
      const context = await browser.newContext({
        viewport: { width, height },
        colorScheme,
        javaScriptEnabled: javascriptEnabled,
        reducedMotion: "reduce",
      });
      const folder = path.join(output, engineName, scenario);
      fs.mkdirSync(folder, { recursive: true });
      for (const route of selected) {
        const page = await context.newPage();
        try {
          console.log("CHECK", engineName, scenario, route);
          const geometry = await validate(page, route, folder);
          if (!javascriptEnabled && route === "/education") {
            await page.getByText("Show remaining qualifications and training").click();
            await expect(page.locator("[data-education-learning]:visible")).toHaveCount(4);
          }
          if (!javascriptEnabled && route === "/github") {
            await page.locator("[data-github-more] > summary").click();
            const expected = JSON.parse(
              fs.readFileSync("src/content/github/repositories.json", "utf8"),
            ).repositories.length;
            await expect(page.locator("[data-repository-id]:visible")).toHaveCount(expected);
          }
          let manual = [];
          if (javascriptEnabled && scenario === "wide-dark" && primary.includes(route)) {
            const result = await new AxeBuilder({ page })
              .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
              .analyze();
            manual = result.incomplete.map((rule) => rule.id);
            assert.equal(
              result.violations.length,
              0,
              result.violations.map((rule) => rule.id).join(", "),
            );
          }
          records.push({ engineName, scenario, route, geometry, manual });
        } catch (error) {
          failures.push({ engineName, scenario, route, error: String(error) });
          console.error("FAIL", engineName, scenario, route, String(error));
        } finally {
          await page.close();
        }
      }
      if (scenario === "wide-dark") {
        try {
          console.log("CHECK repository and education autoplay/pointer/manual controls");
          await testPlayback(browser);
        } catch (error) {
          failures.push({ scenario, route: "carousel interaction", error: String(error) });
          console.error("FAIL carousel interaction", String(error));
        }
      }
      await context.close();
    } finally {
      await browser.close();
    }
  }
  const report = {
    checks: records.length + failures.filter((failure) => failure.engineName).length,
    failures,
    records,
  };
  fs.writeFileSync(
    path.join(output, "balanced-portfolio-report.json"),
    JSON.stringify(report, null, 2),
  );
  console.log(
    "BALANCED_PORTFOLIO_RESULT",
    JSON.stringify({ checks: report.checks, failures: failures.length, output }),
  );
  if (failures.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
