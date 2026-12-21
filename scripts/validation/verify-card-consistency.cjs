const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium, firefox, webkit, expect } = require(
  require.resolve("@playwright/test", { paths: [process.cwd()] }),
);

const mode = process.env.PORTFOLIO_CARD_MODE || "after";
const port = Number(process.env.PORTFOLIO_TEST_PORT || 3000);
const output = path.join(process.env.PORTFOLIO_CARD_OUTPUT || "", mode);
assert.ok(process.env.PORTFOLIO_CARD_OUTPUT, "Set PORTFOLIO_CARD_OUTPUT.");
assert.ok(["before", "after"].includes(mode));
fs.mkdirSync(output, { recursive: true });

const scenarios = [
  ["large-dark", 1920, 1080, "dark", "dark", true],
  ["desktop-light", 1440, 900, "light", "light", true],
  ["laptop-system", 1280, 800, "system", "dark", true],
  ["tablet-system", 768, 1024, "system", "light", true],
  ["mobile-dark", 390, 844, "dark", "dark", true],
  ["small-mobile-light", 320, 760, "light", "light", true],
  ["mobile-no-js", 390, 844, "system", "dark", false],
];
const routes = ["/projects", "/contributions", "/leadership"];
const results = [];
const failures = [];
const fontWarnings = [];

async function metrics(page) {
  return page.evaluate(() => {
    const rect = (e) => {
      const { x, y, width, height, bottom, right } = e.getBoundingClientRect();
      return { x, y, width, height, bottom, right };
    };
    const gridInfo = (selector, cards) => {
      const grid = document.querySelector(selector);
      if (!grid) return null;
      return {
        grid: rect(grid),
        gap: parseFloat(getComputedStyle(grid).columnGap) || 0,
        cards: [...grid.querySelectorAll(cards)].map((card) => ({
          ...rect(card),
          cover: card.querySelector("[data-project-cover]")
            ? rect(card.querySelector("[data-project-cover]"))
            : null,
          action: card.querySelector("[data-project-case-study-link]")
            ? rect(card.querySelector("[data-project-case-study-link]"))
            : null,
          details: card.querySelector("[data-contribution-details]")
            ? rect(card.querySelector("[data-contribution-details]"))
            : null,
          open: Boolean(card.querySelector("details[open]")),
        })),
      };
    };
    const leadership = [...document.querySelectorAll("[data-leadership-record]")].map((card) => {
      const intro = card.querySelector("[data-leadership-intro]");
      const summary = card.querySelector("[data-leadership-summary]");
      const image = card.querySelector("figure");
      return {
        ...rect(card),
        intro: intro ? rect(intro) : null,
        summary: summary ? rect(summary) : null,
        figure: image ? rect(image) : null,
        image: image?.querySelector("img") ? rect(image.querySelector("img")) : null,
        caption: image?.querySelector("figcaption")?.textContent || "",
        sections: card.querySelector("[data-leadership-sections]")
          ? rect(card.querySelector("[data-leadership-sections]"))
          : null,
      };
    });
    return {
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      featured: gridInfo("[data-featured-projects]", "[data-project-card]"),
      explorer: gridInfo("[data-project-results]", "[data-project-card]"),
      contributions: gridInfo("[data-contribution-grid]", "[data-contribution-card]"),
      leadership,
      leadershipPageWidth:
        document.querySelector("[data-leadership-page] > section")?.getBoundingClientRect().width ||
        null,
    };
  });
}

const near = (a, b, tol = 2) => Math.abs(a - b) <= tol;
function rowGroups(cards) {
  const rows = [];
  for (const card of cards) {
    const row = rows.find((group) => near(group[0].y, card.y));
    if (row) row.push(card);
    else rows.push([card]);
  }
  return rows;
}
function checkGrid(info, name, list = false) {
  assert.ok(info?.cards.length, name + ": no cards found");
  const columns = list || info.grid.width < 768 ? 1 : 2;
  const expected = Math.min(columns, info.cards.length);
  const groups = rowGroups(info.cards);
  assert.equal(groups[0].length, expected, name + ": incorrect number of columns");
  for (const row of groups) {
    const left = Math.min(...row.map((card) => card.x));
    const right = Math.max(...row.map((card) => card.right));
    assert.ok(near(left - info.grid.x, info.grid.right - right), name + ": row is not centered");
    const expectedWidth = (info.grid.width - (columns - 1) * info.gap) / columns;
    assert.ok(near(row[0].width, expectedWidth), name + ": partial row card width differs");
    assert.ok(row.length <= columns, name + ": unexpected card count in row");
    for (const card of row) {
      assert.ok(card.width > 0 && card.height > 0, name + ": zero-sized card");
      assert.ok(
        card.x >= info.grid.x - 2 && card.right <= info.grid.right + 2,
        name + ": outside grid",
      );
      assert.ok(near(card.width, row[0].width), name + ": unequal card widths");
      assert.ok(near(card.height, row[0].height), name + ": unequal card heights");
      if (card.cover) {
        assert.ok(
          near(card.cover.width / card.cover.height, 1.6, 0.04),
          name + ": cover aspect ratio changed",
        );
        assert.ok(near(card.cover.height, row[0].cover.height), name + ": cover heights differ");
      }
      if (card.action && row[0].action && !card.open && !row[0].open) {
        assert.ok(
          near(card.action.bottom, row[0].action.bottom),
          name + ": case-study action bottoms differ",
        );
      }
    }
  }
}
function check(route, m) {
  assert.ok(m.scrollWidth <= m.width + 2, "Horizontal overflow");
  if (route === "/projects") {
    checkGrid(m.featured, "Featured projects");
    checkGrid(m.explorer, "Project explorer");
  } else if (route === "/contributions") {
    checkGrid(m.contributions, "Contributions");
  } else {
    assert.equal(m.leadership.length, 2, "Leadership records");
    const [first, second] = m.leadership;
    assert.ok(
      near(first.x, second.x) && near(first.width, second.width),
      "Leadership widths differ",
    );
    assert.ok(first.bottom <= second.y + 2, "Leadership records must form separate rows");
    for (const card of m.leadership) {
      assert.ok(
        card.intro && card.summary && card.figure && card.sections && card.image,
        "Missing editorial content",
      );
      assert.match(card.caption, /illustrat/i);
      assert.ok(
        near(card.image.width / card.image.height, 16 / 9, 0.05),
        "Leadership image aspect ratio",
      );
      assert.ok(card.sections.y >= card.intro.bottom - 2, "Sections overlap intro");
      if (m.leadershipPageWidth >= 832) {
        assert.ok(card.summary.right < card.figure.x + 2, "Expected summary left and image right");
      } else {
        assert.ok(card.summary.bottom <= card.figure.y + 2, "Expected stacked summary and image");
      }
    }
  }
}
async function fonts(page, js) {
  if (!js) return "skipped-no-js";
  let timer;
  try {
    return await Promise.race([
      page.evaluate(() => document.fonts.ready.then(() => "ready")),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve("timeout"), 5000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
async function capture(page, route, dir) {
  const selectors =
    route === "/projects"
      ? ["[data-featured-projects]", "[data-project-results]"]
      : route === "/contributions"
        ? ["[data-contribution-grid]"]
        : ["[data-leadership-record]"];
  for (const [index, selector] of selectors.entries()) {
    const target = page.locator(selector).first();
    await target.evaluate(
      (element) => {
        element.scrollIntoView({ block: "start", behavior: "instant" });
        window.scrollBy(0, -120);
      },
      undefined,
      { timeout: 15000 },
    );
    // A viewport screenshot records composition without rasterising the entire long catalogue.
    await page.screenshot({
      path: path.join(dir, route.slice(1) + "-" + index + ".png"),
      animations: "disabled",
      timeout: 15000,
    });
    if (route === "/leadership") {
      const second = page.locator(selector).nth(1);
      await second.evaluate(
        (element) => {
          element.scrollIntoView({ block: "start", behavior: "instant" });
          window.scrollBy(0, -120);
        },
        undefined,
        { timeout: 15000 },
      );
      await page.screenshot({
        path: path.join(dir, "leadership-second.png"),
        animations: "disabled",
        timeout: 15000,
      });
    }
  }
}

async function run() {
  for (const [engineName, engine] of [
    ["chromium", chromium],
    ["firefox", firefox],
    ["webkit", webkit],
  ]) {
    const browser = await engine.launch({ headless: true });
    try {
      for (const [scenario, width, height, preference, scheme, js] of scenarios) {
        const directory = path.join(output, engineName, scenario);
        fs.mkdirSync(directory, { recursive: true });
        const context = await browser.newContext({
          viewport: { width, height },
          colorScheme: scheme,
          reducedMotion: "reduce",
          javaScriptEnabled: js,
        });
        try {
          if (js)
            await context.addInitScript((choice) => {
              localStorage.setItem("upetha-portfolio-theme", choice);
              sessionStorage.setItem("upetha-portfolio-globe-intro-v1", "completed");
            }, preference);
          const page = await context.newPage();
          for (const route of routes) {
            const record = { engine: engineName, scenario, route };
            console.log("CHECK", mode, engineName, scenario, route);
            try {
              const response = await page.goto("http://127.0.0.1:" + port + route, {
                waitUntil: "domcontentloaded",
                timeout: 30000,
              });
              assert.ok(response?.ok(), "HTTP response status " + response?.status());
              await expect(page.locator("main#main-content")).toBeVisible({ timeout: 15000 });
              if (js) {
                await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
                await expect(page.locator("html")).toHaveAttribute(
                  "data-theme-preference",
                  preference,
                );
                if (route === "/projects")
                  await expect(page.locator("[data-project-explorer]")).toHaveAttribute(
                    "data-hydrated",
                    "true",
                  );
              }
              record.fonts = await fonts(page, js);
              if (record.fonts === "timeout")
                fontWarnings.push({ engine: engineName, scenario, route });
              record.metrics = await metrics(page);
              if (mode === "after") {
                check(route, record.metrics);
                if (route === "/projects" && js) {
                  await page.locator('[data-project-view="list"]').click({ timeout: 15000 });
                  await expect(page.locator("[data-project-results]")).toHaveAttribute(
                    "data-view",
                    "list",
                  );
                  checkGrid((await metrics(page)).explorer, "Project list", true);
                  await page.locator('[data-project-view="grid"]').click({ timeout: 15000 });
                  await expect(page.locator("[data-project-results]")).toHaveAttribute(
                    "data-view",
                    "grid",
                  );
                  checkGrid((await metrics(page)).explorer, "Project grid restored");
                }
                if (route === "/contributions") {
                  const details = page.locator("[data-contribution-details]").first();
                  await details.locator("summary").click({ timeout: 15000 });
                  await expect(details).toHaveAttribute("open", "");
                  const expanded = await metrics(page);
                  assert.ok(
                    expanded.scrollWidth <= expanded.width + 2,
                    "Expanded contribution overflows",
                  );
                  await details.locator("summary").click({ timeout: 15000 });
                  await expect(details).not.toHaveAttribute("open", "");
                  checkGrid((await metrics(page)).contributions, "Contributions collapsed again");
                }
              }
              if (engineName === "chromium" && js) await capture(page, route, directory);
              console.log("PASS", engineName, scenario, route);
            } catch (error) {
              record.error = String(error.message || error);
              failures.push({ engine: engineName, scenario, route, error: record.error });
              console.error("FAIL", engineName, scenario, route, record.error);
            }
            results.push(record);
            if (page.isClosed()) throw new Error("Browser page closed; stop remaining checks");
          }
        } finally {
          await context.close();
        }
      }
    } finally {
      await browser.close();
    }
  }
}
run()
  .catch((error) => {
    failures.push({ error: String(error.stack || error) });
  })
  .finally(() => {
    const report = { mode, checks: results.length, expected: 63, failures, fontWarnings, results };
    fs.writeFileSync(
      path.join(output, "card-consistency-report.json"),
      JSON.stringify(report, null, 2),
    );
    console.log(
      "CARD_CONSISTENCY_RESULT",
      JSON.stringify({
        mode,
        checks: results.length,
        expected: 63,
        failures: failures.length,
        fontWarnings: fontWarnings.length,
        output,
      }),
    );
    if (failures.length || results.length !== 63) process.exitCode = 1;
  });
