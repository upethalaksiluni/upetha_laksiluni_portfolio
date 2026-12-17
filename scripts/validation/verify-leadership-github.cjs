"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { expect } = require("@playwright/test");
const {
  launchValidationBrowser,
  observePageHealth,
  resolveBaseURL,
} = require("./browser-runtime.cjs");

const scenarios = [
  { name: "desktop-light", width: 1440, height: 900, theme: "light", js: true },
  { name: "desktop-dark", width: 1440, height: 900, theme: "dark", js: true },
  { name: "tablet-light", width: 768, height: 1024, theme: "light", js: true },
  { name: "tablet-dark", width: 768, height: 1024, theme: "dark", js: true },
  { name: "mobile-light", width: 390, height: 844, theme: "light", js: true },
  { name: "mobile-dark", width: 390, height: 844, theme: "dark", js: true },
  { name: "mobile-no-js", width: 390, height: 844, theme: "dark", js: false },
];

async function checkOverflow(page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    .toBe(true);
}

async function checkIllustrations(page) {
  const figures = page.locator("[data-portfolio-illustration]");
  await expect(figures).toHaveCount(3);
  for (const figure of await figures.all()) {
    const image = figure.locator("img");
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0))
      .toBe(true);
    await expect(figure.locator("figcaption")).toBeVisible();
    assert.ok(await image.getAttribute("alt"));
  }
}

async function capture(page, route, scenario) {
  if (process.env.PORTFOLIO_TEST_BROWSER !== "chromium" || !scenario.js) return;
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: path.join(process.env.PORTFOLIO_SCREENSHOT_DIR, route + "-" + scenario.name + ".jpg"),
    fullPage: true,
    type: "jpeg",
    quality: 85,
    animations: "disabled",
  });
}

async function main() {
  const base = resolveBaseURL();
  const browser = await launchValidationBrowser();
  const snapshot = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), "src/content/github/repositories.json"), "utf8"),
  );
  const total = snapshot.repositories.length;
  const sorted = [...snapshot.repositories].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || a.id - b.id,
  );
  let passed = 0;

  try {
    for (const scenario of scenarios) {
      const context = await browser.newContext({
        viewport: { width: scenario.width, height: scenario.height },
        colorScheme: scenario.theme,
        javaScriptEnabled: scenario.js,
        reducedMotion: "reduce",
      });

      try {
        const page = await context.newPage();
        const health = observePageHealth(page);
        page.setDefaultTimeout(15000);

        let response = await page.goto(base + "/leadership");
        assert.equal(response?.status(), 200);
        if (scenario.js) {
          const theme = page.getByRole("group", { name: "Colour theme preference" });
          await theme
            .getByRole("button", {
              name: scenario.theme === "dark" ? "Dark" : "Light",
              exact: true,
            })
            .click();
          await expect(page.locator("html")).toHaveAttribute("data-theme", scenario.theme);
        }
        await expect(
          page.getByRole("heading", { level: 1, name: "Leadership & Activities" }),
        ).toBeVisible();
        await expect(page.locator("[data-leadership-record]")).toHaveCount(2);
        await expect(page.getByRole("link", { name: "Explore education" })).toHaveAttribute(
          "href",
          "/education",
        );
        await expect(page.getByRole("link", { name: "Explore experience" })).toHaveAttribute(
          "href",
          "/experience",
        );
        await checkIllustrations(page);
        await checkOverflow(page);
        await capture(page, "leadership", scenario);
        console.log("PASS: leadership", scenario.name);
        passed++;

        response = await page.goto(base + "/github");
        assert.equal(response?.status(), 200);
        await expect(
          page.getByRole("heading", { level: 1, name: "GitHub & Engineering Activity" }),
        ).toBeVisible();
        await expect(page.locator("[data-github-page]")).toBeVisible();

        if (snapshot.fetchedAt) {
          await expect(page.locator("[data-github-total]")).toHaveText(String(total));
          const inventory = page.locator("[data-github-inventory]");
          const cards = inventory.locator("[data-repository-id]");

          if (scenario.js) {
            await expect(inventory.getByRole("searchbox")).toBeVisible();
            await expect(cards).toHaveCount(Math.min(9, total));

            if (total > 9) {
              const first = await cards.first().getAttribute("data-repository-id");
              assert.ok(first);
              await inventory.getByRole("button", { name: "Next page" }).click();
              await expect(cards.first()).not.toHaveAttribute("data-repository-id", first);
              await expect(cards).toHaveCount(Math.min(9, total - 9));
              await inventory.getByRole("button", { name: "Previous page" }).click();
              await expect(cards.first()).toHaveAttribute("data-repository-id", first);
            }

            if (total > 0) {
              await inventory.getByRole("searchbox").fill(sorted[0].name);
              await expect(
                inventory.locator(`[data-repository-id="${sorted[0].id}"]`),
              ).toBeVisible();
              await inventory.getByRole("searchbox").fill("___no_match_351087___");
              await expect(cards).toHaveCount(0);
              await expect(inventory.getByText("No matching repositories")).toBeVisible();
              await inventory.getByRole("button", { name: "Reset filters" }).click();
              await expect(cards).toHaveCount(Math.min(9, total));

              const forkCount = snapshot.repositories.filter(
                (repository) => repository.fork,
              ).length;
              await inventory.getByLabel("Repository status").selectOption("fork");
              await expect(cards).toHaveCount(Math.min(9, forkCount));
              await expect(inventory.locator("[data-repo-kind='fork']")).toHaveCount(
                Math.min(9, forkCount),
              );
              await inventory.getByRole("button", { name: "Reset filters" }).click();

              const language = sorted.find((repository) => repository.language)?.language;
              if (language) {
                await inventory.getByLabel("Primary language").selectOption(language);
                const matching = snapshot.repositories.filter(
                  (repository) => repository.language === language,
                );
                await expect(cards).toHaveCount(Math.min(9, matching.length));
                await inventory.getByRole("button", { name: "Reset filters" }).click();
              }

              const mostStarred = [...sorted].sort(
                (a, b) =>
                  b.stars - a.stars ||
                  Date.parse(b.updatedAt) - Date.parse(a.updatedAt) ||
                  a.id - b.id,
              )[0];
              await inventory.getByLabel("Sort repositories").selectOption("stars");
              await expect(cards.first()).toHaveAttribute(
                "data-repository-id",
                String(mostStarred.id),
              );
              await inventory.getByRole("button", { name: "Reset filters" }).click();
            }
          } else {
            const visibleCards = inventory.locator("[data-repository-id]:visible");
            await expect(visibleCards).toHaveCount(Math.min(9, total));

            if (total > 9) {
              const more = inventory.locator("[data-github-more]");
              await expect(more).toBeVisible();
              await more.locator("summary").click();
              await expect.poll(() => more.evaluate((element) => element.open)).toBe(true);
              await expect(visibleCards).toHaveCount(total);
              await more.locator("summary").click();
              await expect.poll(() => more.evaluate((element) => element.open)).toBe(false);
            }
          }
        } else {
          await expect(page.locator("[data-github-offline]")).toBeVisible();
          await expect(page.locator("[data-github-total]")).toHaveCount(0);
        }

        await checkIllustrations(page);
        await checkOverflow(page);
        await capture(page, "github", scenario);
        health.assertHealthy();
        console.log("PASS: github", scenario.name);
        passed++;
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  assert.equal(passed, 14);
  console.log("LEADERSHIP AND GITHUB SCENARIOS PASSED:", passed);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
