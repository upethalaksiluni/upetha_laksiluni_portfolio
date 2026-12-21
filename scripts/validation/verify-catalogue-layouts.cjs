const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const selectors = {
  skills: "[data-featured-skills]",
  skillCards: ":scope > details[data-skill-card]",
  categories: "[data-category-grid]",
  categoryCards: ":scope > [data-skill-category]",
  githubPair: "[data-github-page] > div:has(> [data-github-featured])",
  githubGrids: "[data-github-inventory] div:has(> [data-repository-id])",
  repositories: ":scope > [data-repository-id]",
  serviceGrids: "[data-service-category] > div[data-result-count]",
  services: ":scope > [data-service-card]",
  gallery: "[data-service-gallery] > div:has(> figure[data-service-visual])",
  galleryItems: ":scope > figure[data-service-visual]",
  credentials: "[data-credentials-page] div:has(> [data-credential-record])",
  credentialCards: ":scope > [data-credential-record]",
  academic: "[data-education-page] [data-academic-record]",
};

const near = (a, b, tolerance = 2) =>
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance;

function rows(cards) {
  const groups = [];
  for (const card of cards) {
    if (!(card.width > 0 && card.height > 0)) continue;
    let row = groups.find((group) => near(group[0].y, card.y));
    if (!row) {
      row = [];
      groups.push(row);
    }
    row.push(card);
  }
  return groups;
}

function checksFor(metrics, route) {
  const issues = [];
  const check = (condition, message) => {
    if (!condition) issues.push(message);
  };
  const equalRows = (name, grid, equalHeight = true) => {
    for (const row of rows(grid.items)) {
      for (const item of row.slice(1)) {
        check(near(item.width, row[0].width), name + ": unequal row widths");
        if (equalHeight) {
          check(near(item.height, row[0].height), name + ": unequal row heights");
        }
        if (item.action && row[0].action) {
          check(near(item.action.bottom, row[0].action.bottom), name + ": action alignment");
        }
      }
    }
  };
  const checkAdaptive = (name, grid, minimum) => {
    const actual = rows(grid.items)[0]?.length || 0;
    const canFit = Math.max(
      1,
      Math.floor((grid.width + grid.gap + 0.5) / (minimum * metrics.rem + grid.gap)),
    );
    const expected = Math.min(grid.items.length, 3, canFit);
    check(actual === expected, name + ": expected " + expected + " columns; observed " + actual);
  };
  const imageFrames = (name, grid, ratio) => {
    for (const item of grid.items) {
      const frame = item.frame;
      check(Boolean(frame && frame.width > 0 && frame.height > 0), name + ": missing media frame");
      if (frame) {
        check(near(frame.width / ratio, frame.height), name + ": wrong image-frame aspect ratio");
        check(item.fit === "contain", name + ": illustration may be cropped");
        if (item.image) {
          check(
            Math.abs(item.image.width - frame.width) <= 2 &&
              Math.abs(item.image.height - frame.height) <= 2,
            name + ": illustration box does not match the frame",
          );
        }
      }
    }
  };

  check(metrics.scrollWidth <= metrics.viewport + 2, "Horizontal document overflow");
  check(
    metrics.horizontalOffenders.length === 0,
    "Component overflow: " + metrics.horizontalOffenders.join(", "),
  );
  if (route === "/skills") {
    check(metrics.skills?.items.length === 18, "Expected 18 featured capabilities");
    if (metrics.skills) {
      equalRows("Featured capabilities", metrics.skills);
      checkAdaptive("Featured capabilities", metrics.skills, 16);
      for (const item of metrics.skills.items) {
        check(
          item.summary && near(item.summary.height, item.height - item.borderBlock),
          "Closed skill summary does not fill card",
        );
      }
    }
    if (metrics.categories) equalRows("Skill categories", metrics.categories);
  } else if (route === "/github") {
    check(metrics.githubPair?.items.length === 2, "Missing GitHub editorial pair");
    if (metrics.githubPair) equalRows("GitHub editorial pair", metrics.githubPair);
    check(metrics.repositories.length > 0, "Missing GitHub repositories");
    for (const grid of metrics.repositories) {
      equalRows("Repository cards", grid);
      checkAdaptive("Repository cards", grid, 18);
    }
  } else if (route === "/services") {
    check(
      metrics.services.reduce((n, grid) => n + grid.items.length, 0) === 25,
      "Expected 25 service cards",
    );
    for (const grid of metrics.services) {
      equalRows("Service cards", grid);
      imageFrames("Service covers", grid, 16 / 9);
    }
  } else if (route.startsWith("/services/")) {
    const sampleCounts = {
      "/services/ict-tuition-grade-6-9": 0,
      "/services/website-development": 1,
      "/services/backend-development": 2,
      "/services/technology-prototyping": 3,
    };
    if (Object.hasOwn(sampleCounts, route)) {
      check(
        (metrics.gallery?.items.length || 0) === sampleCounts[route],
        "Illustration inventory changed",
      );
    }
    if (metrics.gallery) {
      equalRows("Service gallery", metrics.gallery);
      checkAdaptive("Service gallery", metrics.gallery, 20);
      imageFrames("Service gallery", metrics.gallery, 16 / 10);
      check(
        metrics.gallery.items.every((item) => item.caption),
        "Service illustration caption missing",
      );
      if (metrics.gallery.items.length === 1) {
        check(
          metrics.gallery.width <= 42 * metrics.rem + 2,
          "Single illustration exceeds reading width",
        );
      }
    }
  } else if (route === "/credentials") {
    check(metrics.credentials.length > 0, "Missing credential catalogue");
    for (const grid of metrics.credentials) equalRows("Credential cards", grid);
  } else if (route === "/education") {
    check(metrics.academic > 0, "Missing academic timeline");
  }
  return issues;
}

async function measure(page) {
  return page.evaluate((s) => {
    const rect = (element) => {
      const { x, y, width, height, right, bottom } = element.getBoundingClientRect();
      return { x, y, width, height, right, bottom };
    };
    const visible = (element) =>
      !element.parentElement?.closest("details:not([open])") &&
      element.getBoundingClientRect().width > 0 &&
      element.getBoundingClientRect().height > 0;
    const makeGrid = (element, cardSelector, kind) => {
      if (!element || !visible(element)) return null;
      const style = getComputedStyle(element);
      return {
        ...rect(element),
        gap: parseFloat(style.columnGap) || 0,
        items: [...element.querySelectorAll(cardSelector)].filter(visible).map((card) => {
          const css = getComputedStyle(card);
          const summary = card.querySelector(":scope > summary");
          const figure =
            kind === "service"
              ? card.querySelector(":scope > figure[data-service-visual]")
              : kind === "gallery"
                ? card
                : null;
          const frame = figure?.querySelector(":scope > div");
          const img = frame?.querySelector("img");
          const action = kind === "service" ? card.querySelector('a[href^="/services/"]') : null;
          return {
            ...rect(card),
            summary: summary ? rect(summary) : null,
            borderBlock: parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth),
            frame: frame ? rect(frame) : null,
            fit: img ? getComputedStyle(img).objectFit : null,
            image: img ? rect(img) : null,
            caption: Boolean(figure?.querySelector("figcaption")?.textContent?.trim()),
            action: action ? rect(action) : null,
          };
        }),
      };
    };
    const main = document.querySelector("main#main-content");
    const mainRect = main.getBoundingClientRect();
    const grid = (parent, child, kind) => makeGrid(main.querySelector(parent), child, kind);
    const grids = (parent, child, kind) =>
      [...main.querySelectorAll(parent)].map((node) => makeGrid(node, child, kind)).filter(Boolean);
    const horizontalOffenders = [
      ...main.querySelectorAll(
        "[data-skill-card], [data-skill-category], [data-repository-id], [data-service-card], [data-service-gallery] figure, [data-credential-record], [data-academic-record]",
      ),
    ]
      .filter(visible)
      .filter((node) => {
        const bounds = rect(node);
        return bounds.x < mainRect.x - 2 || bounds.right > mainRect.right + 2;
      })
      .map(
        (node) => node.getAttributeNames().find((name) => name.startsWith("data-")) || node.tagName,
      );
    return {
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
      horizontalOffenders,
      skills: grid(s.skills, s.skillCards),
      categories: grid(s.categories, s.categoryCards),
      githubPair: grid(s.githubPair, ":scope > section"),
      repositories: grids(s.githubGrids, s.repositories),
      services: grids(s.serviceGrids, s.services, "service"),
      gallery: grid(s.gallery, s.galleryItems, "gallery"),
      credentials: grids(s.credentials, s.credentialCards),
      academic: main.querySelectorAll(s.academic).length,
    };
  }, selectors);
}

async function verifyDisclosure(page, expect) {
  const cards = page.locator(selectors.skills).locator(selectors.skillCards);
  const first = cards.first();
  const snapshot = await measure(page);
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");
  const expanded = await measure(page);
  assert.ok(
    expanded.skills.items[0].height > snapshot.skills.items[0].height + 5,
    "Native skill did not expand",
  );
  for (let index = 1; index < expanded.skills.items.length; index++) {
    assert.ok(
      expanded.skills.items[index].height <= snapshot.skills.items[index].height + 2,
      "Expanded skill stretched unrelated closed cards",
    );
  }
  await first.locator("summary").click();
  await expect(first).not.toHaveAttribute("open", "");
  return measure(page);
}

async function readyFonts(page, js) {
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

async function main() {
  const { chromium, firefox, webkit, expect } = require(
    require.resolve("@playwright/test", { paths: [process.cwd()] }),
  );
  const mode = process.env.PORTFOLIO_CATALOGUE_MODE || "after";
  const port = Number(process.env.PORTFOLIO_TEST_PORT || 3000);
  const outputBase = process.env.PORTFOLIO_CATALOGUE_OUTPUT;
  assert.ok(outputBase && ["before", "after"].includes(mode), "Set audit mode and output");
  const output = path.join(outputBase, mode);
  fs.mkdirSync(output, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));
  const serviceRoutes = Object.keys(manifest.routes)
    .filter((route) => /^\/services\/[^/]+$/.test(route))
    .sort();
  assert.equal(serviceRoutes.length, 27, "Expected all 27 service detail routes");
  const core = ["/skills", "/github", "/services", "/education", "/credentials"];
  const sample = [
    "/services/ict-tuition-grade-6-9",
    "/services/website-development",
    "/services/backend-development",
    "/services/technology-prototyping",
  ];
  assert.ok(
    sample.every((route) => serviceRoutes.includes(route)),
    "Representative service route missing",
  );
  const scenarios = [
    ["large-dark", 1920, 1080, "dark", "dark", true],
    ["desktop-light", 1440, 900, "light", "light", true],
    ["laptop-system", 1280, 800, "system", "dark", true],
    ["tablet-system", 768, 1024, "system", "light", true],
    ["mobile-dark", 390, 844, "dark", "dark", true],
    ["small-mobile-light", 320, 760, "light", "light", true],
    ["mobile-no-js", 390, 844, "system", "dark", false],
  ];
  const engines = [
    ["chromium", chromium],
    ["firefox", firefox],
    ["webkit", webkit],
  ];
  const results = [];
  const failures = [];
  const fontWarnings = [];
  const expected = 2 * (core.length + serviceRoutes.length) + 19 * (core.length + sample.length);
  const screenshotRoutes = new Set([...core, ...sample]);
  try {
    for (const [engineName, engine] of engines) {
      const browser = await engine.launch({ headless: true });
      try {
        for (const [scenario, width, height, preference, scheme, js] of scenarios) {
          const routes = [
            ...core,
            ...(engineName === "chromium" &&
            ["desktop-light", "small-mobile-light"].includes(scenario)
              ? serviceRoutes
              : sample),
          ];
          const context = await browser.newContext({
            viewport: { width, height },
            colorScheme: scheme,
            reducedMotion: "reduce",
            javaScriptEnabled: js,
          });
          try {
            if (js)
              await context.addInitScript((theme) => {
                localStorage.setItem("upetha-portfolio-theme", theme);
                sessionStorage.setItem("upetha-portfolio-globe-intro-v1", "completed");
              }, preference);
            const page = await context.newPage();
            page.setDefaultTimeout(15000);
            for (const route of routes) {
              const record = { engine: engineName, scenario, route };
              console.log("CHECK", mode, engineName, scenario, route);
              try {
                const response = await page.goto("http://127.0.0.1:" + port + route, {
                  waitUntil: "domcontentloaded",
                  timeout: 30000,
                });
                assert.ok(response?.ok(), "Unexpected HTTP status: " + response?.status());
                await expect(page.locator("main#main-content")).toBeVisible();
                if (js) {
                  await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
                  await expect(page.locator("html")).toHaveAttribute(
                    "data-theme-preference",
                    preference,
                  );
                  if (route === "/github")
                    await expect(
                      page.getByRole("group", { name: "Repository filters" }),
                    ).toBeVisible();
                  if (route === "/services")
                    await expect(
                      page.getByRole("group", { name: "Service categories" }),
                    ).toBeVisible();
                }
                record.fonts = await readyFonts(page, js);
                if (record.fonts === "timeout")
                  fontWarnings.push({ engine: engineName, scenario, route });
                record.metrics = await measure(page);
                record.issues = checksFor(record.metrics, route);
                if (mode === "after" && record.issues.length) {
                  record.initialIssues = record.issues;
                  await page.waitForTimeout(300);
                  record.metrics = await measure(page);
                  record.issues = checksFor(record.metrics, route);
                }
                if (mode === "after" && route === "/skills") {
                  const restored = await verifyDisclosure(page, expect);
                  record.disclosureIssues = checksFor(restored, route);
                  record.issues.push(...record.disclosureIssues);
                }
                if (
                  engineName === "chromium" &&
                  ["desktop-light", "small-mobile-light", "tablet-system"].includes(scenario) &&
                  screenshotRoutes.has(route)
                ) {
                  const dir = path.join(output, engineName, scenario);
                  fs.mkdirSync(dir, { recursive: true });
                  const slug = route.slice(1).replaceAll("/", "--");
                  const component =
                    route === "/skills"
                      ? selectors.skills
                      : route === "/github"
                        ? selectors.githubPair
                        : route.startsWith("/services/") && record.metrics.gallery
                          ? selectors.gallery
                          : null;
                  if (component)
                    await page
                      .locator(component)
                      .screenshot({ path: path.join(dir, slug + ".png"), animations: "disabled" });
                  else
                    await page.screenshot({
                      path: path.join(dir, slug + ".png"),
                      animations: "disabled",
                    });
                }
                if (mode === "after")
                  assert.equal(record.issues.length, 0, record.issues.join("; "));
                console.log(
                  mode === "before" ? "BASELINE" : "PASS",
                  engineName,
                  scenario,
                  route,
                  record.issues.length ? JSON.stringify(record.issues) : "",
                );
              } catch (error) {
                record.error = String(error.message || error);
                failures.push({ engine: engineName, scenario, route, error: record.error });
                console.error("FAIL", engineName, scenario, route, record.error);
              }
              results.push(record);
              if (page.isClosed()) throw new Error("Browser closed during audit");
            }
          } finally {
            await context.close();
          }
        }
      } finally {
        await browser.close();
      }
    }
  } catch (error) {
    failures.push({ error: String(error.stack || error) });
  } finally {
    const report = { mode, checks: results.length, expected, failures, fontWarnings, results };
    fs.writeFileSync(
      path.join(output, "catalogue-layout-report.json"),
      JSON.stringify(report, null, 2),
    );
    console.log(
      "CATALOGUE_LAYOUT_RESULT",
      JSON.stringify({
        mode,
        checks: results.length,
        expected,
        failures: failures.length,
        fontWarnings: fontWarnings.length,
        baselineIssues:
          mode === "before"
            ? results.reduce((n, record) => n + (record.issues?.length || 0), 0)
            : 0,
        output,
      }),
    );
    if (results.length !== expected || failures.length || fontWarnings.length) process.exitCode = 1;
  }
}

if (process.argv[2] === "--self-test") {
  const item = {
    x: 0,
    y: 0,
    width: 300,
    height: 180,
    frame: { width: 300, height: 300 / (16 / 10) },
    fit: "contain",
    caption: true,
  };
  const base = {
    viewport: 960,
    scrollWidth: 960,
    rem: 16,
    horizontalOffenders: [],
    gallery: { width: 616, gap: 16, items: [item, { ...item, x: 316, y: 200 }] },
  };
  assert.deepEqual(checksFor(base, "/services/example"), []);
  const cropped = { ...base, gallery: { ...base.gallery, items: [{ ...item, fit: "cover" }] } };
  assert.ok(checksFor(cropped, "/services/example").some((issue) => issue.includes("cropped")));
  const overflow = { ...base, scrollWidth: 980 };
  assert.ok(checksFor(overflow, "/services/example").includes("Horizontal document overflow"));
  assert.equal(rows([item, { ...item, x: 320 }, { ...item, y: 205 }]).length, 2);
  const paired = {
    ...base,
    gallery: {
      width: 656,
      gap: 16,
      items: [
        { ...item, width: 320, frame: { width: 320, height: 200 } },
        { ...item, x: 336, width: 320, frame: { width: 320, height: 200 } },
      ],
    },
  };
  assert.deepEqual(checksFor(paired, "/services/backend-development"), []);
  paired.gallery.items[1].height += 10;
  assert.ok(
    checksFor(paired, "/services/backend-development").includes(
      "Service gallery: unequal row heights",
    ),
  );
  const absent = { ...base, gallery: null };
  assert.ok(
    checksFor(absent, "/services/technology-prototyping").includes(
      "Illustration inventory changed",
    ),
  );
  console.log("PASS: catalogue geometry self-tests");
} else {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
