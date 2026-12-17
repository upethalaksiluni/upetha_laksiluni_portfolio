"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const { expect } = require("@playwright/test");

const {
  launchValidationBrowser,
  observePageHealth,
  resolveBaseURL,
} = require("./browser-runtime.cjs");

const snapshot = JSON.parse(fs.readFileSync("src/content/github/repositories.json", "utf8"));

const scenarios = [
  {
    name: "desktop-light-full",
    width: 1440,
    height: 900,
    theme: "light",
    motion: "no-preference",
    js: true,
  },
  {
    name: "desktop-dark-full",
    width: 1440,
    height: 900,
    theme: "dark",
    motion: "no-preference",
    js: true,
  },
  {
    name: "mobile-dark-full",
    width: 390,
    height: 844,
    theme: "dark",
    motion: "no-preference",
    js: true,
  },
  {
    name: "system-reduced-motion",
    width: 1440,
    height: 900,
    theme: "dark",
    motion: "reduce",
    js: true,
  },
  {
    name: "application-motion-disabled",
    width: 1440,
    height: 900,
    theme: "dark",
    motion: "no-preference",
    disabled: true,
    js: true,
  },
  {
    name: "mobile-no-javascript",
    width: 390,
    height: 844,
    theme: "dark",
    motion: "no-preference",
    js: false,
  },
];

async function main() {
  const base = resolveBaseURL();

  assert.ok(snapshot.fetchedAt, "A synchronized GitHub snapshot is required for this test.");

  const repositories = snapshot.repositories;

  const targets = [
    repositories.length,
    repositories.filter((repo) => !repo.fork && !repo.archived).length,
    new Set(repositories.map((repo) => repo.language).filter(Boolean)).size,
    repositories.filter((repo) => repo.fork).length,
  ].map(String);

  const browser = await launchValidationBrowser();

  let passed = 0;

  try {
    for (const scenario of scenarios) {
      const context = await browser.newContext({
        viewport: {
          width: scenario.width,
          height: scenario.height,
        },
        colorScheme: scenario.theme,
        reducedMotion: scenario.motion,
        javaScriptEnabled: scenario.js,
      });

      try {
        if (scenario.js) {
          await context.addInitScript(
            ({ disabled }) => {
              if (disabled) {
                localStorage.setItem("upetha-portfolio-animation", "disabled");
              }

              window.__githubMotionStarts = [];

              const observer = new MutationObserver((records) => {
                for (const record of records) {
                  const element = record.target;

                  if (element.getAttribute("data-github-motion") !== "running") {
                    continue;
                  }

                  if (element.hasAttribute("data-github-metric-grid")) {
                    window.__githubMotionStarts.push("metrics");
                  }

                  if (element.hasAttribute("data-github-language-bars")) {
                    window.__githubMotionStarts.push("languages");
                  }
                }
              });

              observer.observe(document, {
                subtree: true,
                attributes: true,
                attributeFilter: ["data-github-motion"],
              });
            },
            { disabled: Boolean(scenario.disabled) },
          );
        }

        const page = await context.newPage();
        const health = observePageHealth(page);

        page.setDefaultTimeout(20000);

        const response = await page.goto(base + "/github");

        assert.equal(response?.status(), 200);

        if (scenario.js) {
          await page
            .getByRole("group", {
              name: "Colour theme preference",
            })
            .getByRole("button", {
              name: scenario.theme === "dark" ? "Dark" : "Light",
              exact: true,
            })
            .click();

          await expect(page.locator("html")).toHaveAttribute(
            "data-motion",
            scenario.disabled ? "disabled" : scenario.motion === "reduce" ? "reduced" : "full",
          );
        }

        const metrics = page.locator("[data-github-metric-grid]");

        const languageBars = page.locator("[data-github-language-bars]");

        const fullMotion = scenario.js && !scenario.disabled && scenario.motion === "no-preference";

        await metrics.scrollIntoViewIfNeeded();
        await expect(metrics).toBeVisible();

        if (fullMotion) {
          await expect(metrics).toHaveAttribute("data-github-motion", "complete");

          const metricStarted = await page.evaluate(() =>
            window.__githubMotionStarts.includes("metrics"),
          );

          assert.equal(metricStarted, true);
        } else {
          await expect(metrics).not.toHaveAttribute("data-github-motion", "running");
        }

        await expect(metrics.locator("[data-github-counter]")).toHaveText(targets);

        if (await languageBars.count()) {
          await languageBars.scrollIntoViewIfNeeded();

          if (fullMotion) {
            await expect(languageBars).toHaveAttribute("data-github-motion", "complete");

            const languagesStarted = await page.evaluate(() =>
              window.__githubMotionStarts.includes("languages"),
            );

            assert.equal(languagesStarted, true);
          } else {
            await expect(languageBars).not.toHaveAttribute("data-github-motion", "running");
          }
        }

        await expect
          .poll(() =>
            page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
          )
          .toBe(true);

        health.assertHealthy();

        passed++;

        console.log("PASS:", scenario.name);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  assert.equal(passed, scenarios.length);

  console.log("GITHUB MOTION SCENARIOS PASSED:", passed);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
