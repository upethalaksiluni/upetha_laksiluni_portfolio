"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ALIASES = {
  "/services/quality-deployment-support": "/services/software-quality-assurance",
  "/services/technical-analysis-planning": "/services/business-analysis",
};
const near = (a, b, tolerance = 3) =>
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance;

function rows(items) {
  const result = [];
  for (const item of items) {
    let row = result.find((group) => near(group[0].top, item.top));
    if (!row) {
      row = [];
      result.push(row);
    }
    row.push(item);
  }
  return result;
}

function checkGrid(grid, issues) {
  const check = (condition, message) => {
    if (!condition) issues.push(grid.kind + ": " + message);
  };
  check(grid.items.length > 0, "no visible items");
  check(
    near(grid.bounds.left, grid.parent.left) && near(grid.bounds.right, grid.parent.right),
    "grid does not fill its parent content",
  );
  const grouped = rows(grid.items);
  // Expected column count is calculated from measured content, not computed CSS.
  const width = grid.bounds.width / grid.rem;
  const limits = {
    pair: [44],
    approach: [34, 53],
    facts: [34, 57, 57],
    related: [38, 57],
    "research-entries": [38],
  };
  const maxColumns = 1 + (limits[grid.kind] || []).filter((limit) => width >= limit).length;
  // Pair thresholds use the page content width; all other grids exactly fill the panel.
  if (grid.kind !== "pair" || width < 43 || width > 45) {
    const boundary = (limits[grid.kind] || []).some((limit) => Math.abs(width - limit) < 0.1);
    if (!boundary)
      check(
        grouped[0]?.length === Math.min(maxColumns, grid.items.length),
        "wrong adaptive column count",
      );
  }
  for (const row of grouped) {
    const left = Math.min(...row.map((item) => item.left));
    const right = Math.max(...row.map((item) => item.right));
    check(
      near(left, grid.bounds.left) && near(right, grid.bounds.right),
      "row does not fill available width",
    );
    for (const item of row) {
      check(near(item.width, row[0].width), "unequal widths in row");
      check(near(item.height, row[0].height), "unequal heights in row");
    }
    if (grid.kind === "related" && row.length > 1) {
      const actions = row.map((item) => item.action).filter(Boolean);
      check(actions.length === row.length, "related card action missing");
      check(
        actions.every((action) => near(action.bottom, actions[0].bottom)),
        "related action bottoms differ",
      );
    }
  }
  if (grid.kind === "related" && grid.items.length === 1) {
    check(near(grid.items[0].width, grid.bounds.width), "single related card is stranded");
    if (grid.bounds.width >= 38 * grid.rem + 1) {
      const { action, heading } = grid.items[0];
      check(
        action && heading && action.left >= heading.right - 3,
        "wide single card is not an editorial strip",
      );
    }
  }
}

function validateMetrics(metrics) {
  const issues = [];
  if (metrics.scroll > metrics.viewport + 2) issues.push("document horizontal overflow");
  for (const grid of metrics.grids) checkGrid(grid, issues);
  if (metrics.kind === "service") {
    if (
      metrics.grids.filter((grid) => grid.kind === "pair").length !== 2 ||
      metrics.grids.find((grid) => grid.kind === "approach")?.items.length !== 6
    ) {
      issues.push("service detail inventory missing");
    }
    if (!metrics.relatedWork || !metrics.cta) issues.push("missing related work or CTA");
    for (const actions of metrics.actionGroups || []) {
      for (const row of rows(actions.items)) {
        if (
          !near(row[0].left, actions.bounds.left) ||
          !near(row.at(-1).right, actions.bounds.right)
        ) {
          issues.push("service qualification or CTA actions do not fill their row");
        }
      }
    }
  } else if (metrics.kind === "research") {
    if (
      !metrics.notice ||
      !metrics.facts ||
      !near(metrics.notice.left, metrics.facts.left) ||
      !near(metrics.notice.right, metrics.facts.right)
    ) {
      issues.push("research validation notice does not align with facts");
    }
    if (metrics.headerFactCount !== 4) issues.push("four header facts required");
    if (
      metrics.singleConsideration &&
      !near(metrics.singleConsideration.width, metrics.considerationsWidth)
    ) {
      issues.push("optional consideration is stranded");
    }
    for (const editorial of metrics.editorials) {
      if (
        editorial.sideBySide &&
        (!near(editorial.text.top, editorial.figure.top) ||
          !near(editorial.figure.right, editorial.bounds.right))
      ) {
        issues.push("illustrated research section is not aligned");
      }
    }
  } else if (metrics.kind === "paper") {
    if (!metrics.document || !metrics.locked) issues.push("paper preview or access gate missing");
  } else {
    issues.push("unrecognised detail route");
  }
  for (const gallery of metrics.galleries || []) {
    for (const row of rows(gallery.items)) {
      const left = Math.min(...row.map((item) => item.left));
      const right = Math.max(...row.map((item) => item.right));
      if (!near(left - gallery.bounds.left, gallery.bounds.right - right)) {
        issues.push("illustration row is not centered");
      }
    }
  }
  for (const image of metrics.images) {
    if (!image.loaded) issues.push("unloaded illustration: " + image.src);
  }
  return issues;
}

function selfTest() {
  const box = (left, top, width, height) => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
  });
  const bounds = box(20, 0, 900, 100);
  const base = { kind: "related", rem: 16, bounds, parent: bounds };
  let issues = [];
  checkGrid(
    {
      ...base,
      items: [{ ...bounds, heading: box(30, 10, 600, 30), action: box(700, 10, 200, 44) }],
    },
    issues,
  );
  assert.deepEqual(issues, []);
  issues = [];
  checkGrid({ ...base, items: [box(320, 0, 300, 100)] }, issues);
  assert.ok(issues.some((issue) => issue.includes("stranded")));
  issues = [];
  checkGrid(
    { ...base, kind: "facts", items: [box(20, 0, 440, 100), box(480, 0, 440, 100)] },
    issues,
  );
  assert.deepEqual(issues, []);
  issues = [];
  checkGrid(
    {
      ...base,
      kind: "facts",
      items: [box(20, 0, 440, 100), box(480, 0, 440, 100), box(20, 120, 440, 100)],
    },
    issues,
  );
  assert.ok(issues.some((issue) => issue.includes("row does not fill")));
  const research = {
    kind: "research",
    viewport: 1000,
    scroll: 1000,
    grids: [],
    notice: bounds,
    facts: bounds,
    headerFactCount: 4,
    editorials: [],
    images: [],
  };
  assert.deepEqual(validateMetrics(research), []);
  assert.ok(
    validateMetrics({ ...research, notice: box(20, 0, 440, 100) }).some((issue) =>
      issue.includes("notice"),
    ),
  );
  console.log(
    "PASS: detail geometry self-tests reject centered singleton, incomplete row and half-width notice",
  );
}

async function measure(page, kind) {
  return page.evaluate((routeKind) => {
    const rect = (element) => {
      if (!element) return null;
      const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
      return { left, top, right, bottom, width, height };
    };
    const content = (element) => {
      const bounds = rect(element);
      const css = getComputedStyle(element);
      const left = bounds.left + parseFloat(css.borderLeftWidth) + parseFloat(css.paddingLeft);
      const right = bounds.right - parseFloat(css.borderRightWidth) - parseFloat(css.paddingRight);
      return { left, right, width: right - left };
    };
    const q = (selector) => document.querySelector(selector);
    const main = q("main#main-content");
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const grids = [...main.querySelectorAll("[data-detail-card-grid]")].map((grid) => ({
      kind: grid.getAttribute("data-detail-card-grid"),
      rem,
      bounds: rect(grid),
      parent: content(grid.parentElement),
      items: [...grid.children].map((item) => ({
        ...rect(item),
        action: rect(item.querySelector(":scope > a")),
        heading: rect(item.querySelector(":scope > h3")),
      })),
    }));
    const considerations = q("[data-research-considerations]");
    const ethics = q("#ethical-considerations");
    const safety = q("#safety-considerations");
    return {
      kind: routeKind,
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      grids,
      actionGroups: [
        ...main.querySelectorAll(
          "[data-service-detail-actions], [data-service-detail-cta] > div:last-child",
        ),
      ].map((group) => ({
        bounds: rect(group),
        items: [...group.querySelectorAll(":scope > a")].map(rect),
      })),
      relatedWork: Boolean(q("[data-service-related-work]")),
      cta: Boolean(q("[data-service-detail-cta]")),
      notice: rect(q("[data-research-validation-note]")),
      facts: rect(q('[data-research-detail] > header [data-detail-card-grid="facts"]')),
      headerFactCount: main.querySelectorAll(
        '[data-research-detail] > header [data-detail-card-grid="facts"] > div',
      ).length,
      singleConsideration: Boolean(ethics) !== Boolean(safety) ? rect(ethics || safety) : null,
      considerationsWidth: rect(considerations)?.width,
      editorials: [...main.querySelectorAll("[data-research-editorial]")].map((element) => {
        const text = rect(element.querySelector(":scope > div"));
        const figure = rect(element.querySelector(":scope > figure"));
        return {
          bounds: rect(element),
          text,
          figure,
          sideBySide: figure.left >= text.right - 3 && figure.left > text.left + 10,
        };
      }),
      galleries: [
        ...main.querySelectorAll(
          "[data-service-gallery] > div:has(> figure[data-service-visual]), [data-research-gallery] [data-gallery-grid]",
        ),
      ].map((grid) => ({
        bounds: rect(grid),
        items: [...grid.children].map(rect),
      })),
      document: Boolean(q("[data-research-document]")),
      locked: Boolean(q("[data-locked-document]")),
      images: [...main.querySelectorAll("img")]
        .filter((img) => img.getBoundingClientRect().width > 0)
        .map((img) => ({
          src: img.getAttribute("src"),
          loaded: img.complete && img.naturalWidth > 0,
        })),
    };
  }, kind);
}

async function withTimeout(promise, millis, message) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), millis);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

// Batch 41.1.1: isolate route caches, preserve HTTP evidence, and recheck
// contrast findings without hiding content or weakening the original geometry checks.
function acceptedStatus(status, warm = false, coldVerified = false) {
  return (
    Number.isInteger(status) &&
    ((status >= 200 && status < 300) || (status === 304 && warm && coldVerified))
  );
}

function canonicalRoute(route) {
  return ALIASES[route] || route;
}

function recheckOutcome(result, target) {
  const matching = (rule) =>
    rule.id === "color-contrast" &&
    rule.nodes.some((node) => JSON.stringify(node.target) === JSON.stringify(target));
  if (result.violations.length) return "violation";
  if (result.incomplete.some(matching)) return "incomplete";
  if (result.passes.some(matching)) return "pass";
  return "unverified";
}

function diagnosticSelfTest() {
  assert.ok(acceptedStatus(200));
  for (const status of [null, 0, 301, 308, 304, 400, 404, 500, 503]) {
    assert.equal(acceptedStatus(status), false);
  }
  assert.equal(acceptedStatus(304, true, false), false);
  assert.equal(acceptedStatus(304, false, true), false);
  assert.equal(acceptedStatus(304, true, true), true);
  assert.equal(acceptedStatus(404, true, true), false);
  assert.equal(
    canonicalRoute("/services/quality-deployment-support"),
    "/services/software-quality-assurance",
  );
  assert.equal(
    canonicalRoute("/services/technical-analysis-planning"),
    "/services/business-analysis",
  );
  const target = ["#target"];
  const rule = { id: "color-contrast", nodes: [{ target }] };
  const result = { violations: [], incomplete: [], passes: [] };
  assert.equal(recheckOutcome({ ...result, passes: [rule] }, target), "pass");
  assert.equal(
    recheckOutcome({ ...result, incomplete: [rule], passes: [rule] }, target),
    "incomplete",
  );
  assert.equal(
    recheckOutcome({ ...result, violations: [rule], passes: [rule] }, target),
    "violation",
  );
  assert.equal(recheckOutcome(result, target), "unverified");
  assert.equal(recheckOutcome({ ...result, passes: [rule] }, ["#other"]), "unverified");
  console.log("PASS: cold/warm HTTP policy, strict aliases and contrast recheck self-tests");
}

async function createContext(browser, options) {
  const context = await browser.newContext(options);
  try {
    if (options.javaScriptEnabled)
      await context.addInitScript((theme) => {
        localStorage.setItem("upetha-portfolio-theme", theme);
        localStorage.setItem("upetha-portfolio-animation", "system");
      }, options.colorScheme);
    context.setDefaultTimeout(12000);
    return context;
  } catch (error) {
    await context.close();
    throw error;
  }
}

async function navigate(page, origin, route, record, expect, warm = false, coldVerified = false) {
  const navigation = {
    requested: route,
    expected: canonicalRoute(route),
    warm,
    responses: [],
    failedRequests: [],
  };
  record.navigation = navigation;
  const responseListener = (response) => {
    if (response.request().isNavigationRequest()) {
      navigation.responses.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText(),
      });
    }
  };
  const failureListener = (request) => {
    if (request.isNavigationRequest())
      navigation.failedRequests.push({ url: request.url(), error: request.failure()?.errorText });
  };
  page.on("response", responseListener);
  page.on("requestfailed", failureListener);
  try {
    const response = await page.goto(origin + route, {
      waitUntil: "domcontentloaded",
      timeout: 25000,
    });
    navigation.finalUrl = page.url();
    navigation.status = response?.status() ?? null;
    navigation.statusText = response?.statusText() ?? null;
    assert.ok(
      acceptedStatus(navigation.status, warm, coldVerified),
      "HTTP response failed: " + JSON.stringify(navigation),
    );
    const expectedUrl = new URL(origin + canonicalRoute(route));
    const actualUrl = new URL(page.url());
    assert.equal(actualUrl.origin, expectedUrl.origin, "unexpected redirect origin");
    assert.equal(actualUrl.pathname, expectedUrl.pathname, "unexpected redirect path");
    assert.equal(actualUrl.search, expectedUrl.search, "unexpected redirect query");
    await expect(page.locator("main#main-content h1")).toBeVisible();
    const kind = route.startsWith("/services/")
      ? "service"
      : route.endsWith("/paper")
        ? "paper"
        : "research";
    const marker =
      kind === "service"
        ? "[data-service-detail]"
        : kind === "research"
          ? "[data-research-detail]"
          : "[data-research-paper-access]";
    await expect(page.locator(marker)).toHaveCount(1);
    if (kind === "service") {
      await expect(page.locator(marker)).toHaveAttribute(
        "data-service-detail",
        expectedUrl.pathname.split("/").at(-1),
      );
    }
    if (navigation.status === 304) console.log("VERIFIED WARM CACHE REVALIDATION", route);
    return kind;
  } finally {
    navigation.finalUrl = page.url();
    page.off("response", responseListener);
    page.off("requestfailed", failureListener);
  }
}

async function probeRepeatedRoutes(browser, origin, options, expect, coldRecords) {
  const records = [];
  for (const [alias, canonical] of Object.entries(ALIASES)) {
    // Match the two orderings that failed in the original Firefox run.
    const order = alias.includes("quality-deployment") ? [alias, canonical] : [canonical, alias];
    const context = await createContext(browser, options);
    try {
      for (let index = 0; index < order.length; index++) {
        const route = order[index];
        const record = { scenario: "firefox-desktop-dark-warm-probe", route, issues: [] };
        const page = await context.newPage();
        try {
          const coldVerified = coldRecords.some(
            (item) =>
              item.route === route &&
              item.scenario === "firefox-desktop-dark" &&
              item.navigation &&
              acceptedStatus(item.navigation.status) &&
              item.geometry &&
              !item.issues.length,
          );
          assert.ok(coldVerified, "independent cold route validation missing");
          await navigate(page, origin, route, record, expect, index === 1, coldVerified);
        } catch (error) {
          record.issues.push(String(error));
        } finally {
          await page.close();
        }
        console.log(
          record.issues.length ? "WARM PROBE FAIL" : "WARM PROBE PASS",
          route,
          record.navigation?.status ?? "no-response",
          ...record.issues,
        );
        records.push(record);
      }
    } finally {
      await context.close();
    }
  }
  return records;
}

async function returnToTop(page) {
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
  await page.waitForFunction(() => window.scrollY <= 2, undefined, { timeout: 3000 });
}

async function auditAccessibility(page, AxeBuilder, record) {
  // Loading lazy images scrolls the document. Reset before the primary scan.
  await returnToTop(page);
  const result = await withTimeout(
    new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze(),
    45000,
    "axe timed out",
  );
  record.issues.push(...result.violations.map((rule) => "axe " + rule.id));
  record.axeViolations = result.violations.map((rule) => ({
    id: rule.id,
    nodes: rule.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
  }));
  record.initialManual = result.incomplete.map((rule) => ({
    id: rule.id,
    nodes: rule.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
  }));
  record.contrastRechecks = [];
  const deadline = Date.now() + 45000;
  let scopedTimedOut = false;
  for (const rule of result.incomplete) {
    const remaining = [];
    for (const node of rule.nodes) {
      const target = node.target;
      if (
        rule.id !== "color-contrast" ||
        target.length !== 1 ||
        typeof target[0] !== "string" ||
        scopedTimedOut ||
        Date.now() >= deadline
      ) {
        remaining.push(target);
        continue;
      }
      const entry = { target, outcome: "unverified" };
      try {
        const locator = page.locator(target[0]);
        assert.equal(await locator.count(), 1, "ambiguous axe target");
        await locator.evaluate(
          (element) =>
            element.scrollIntoView({
              block: "center",
              inline: "nearest",
              behavior: "instant",
            }),
          undefined,
          { timeout: 3000 },
        );
        // Give the browser a paint opportunity before reading contrast.
        await withTimeout(
          page.evaluate(
            () =>
              new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          ),
          3000,
          "paint timed out",
        );
        const check = await withTimeout(
          new AxeBuilder({ page }).include(target[0]).withRules(["color-contrast"]).analyze(),
          12000,
          "scoped contrast check timed out",
        );
        entry.outcome = recheckOutcome(check, target);
        entry.findings = [...check.violations, ...check.incomplete].map((item) => ({
          id: item.id,
          nodes: item.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
        }));
        if (entry.outcome === "violation") {
          record.issues.push("axe color-contrast (scoped recheck): " + target.join(" "));
        }
      } catch (error) {
        entry.error = String(error);
        if (entry.error.includes("timed out")) {
          scopedTimedOut = true;
          record.issues.push("scoped contrast scan timed out: " + target.join(" "));
        }
      }
      record.contrastRechecks.push(entry);
      // Only an explicit pass of the original target resolves that finding.
      // No-result, timeouts and ambiguous or still-incomplete targets stay pending.
      if (entry.outcome !== "pass") remaining.push(target);
    }
    if (remaining.length) record.manual.push({ id: rule.id, nodes: remaining });
  }
  if (record.manual.length)
    console.warn(
      "MANUAL REVIEW",
      record.scenario,
      record.route,
      record.manual.reduce((sum, rule) => sum + rule.nodes.length, 0),
      "unresolved node(s)",
    );
  await returnToTop(page);
}

async function audit() {
  const { chromium, firefox, webkit, expect } = require("@playwright/test");
  const { AxeBuilder } = require("@axe-core/playwright");
  const output = process.env.PORTFOLIO_DETAIL_OUTPUT;
  assert.ok(output, "Set PORTFOLIO_DETAIL_OUTPUT");
  fs.mkdirSync(output, { recursive: true });
  const origin = "http://127.0.0.1:" + (process.env.PORTFOLIO_TEST_PORT || "3000");
  const manifest = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));
  const services = Object.keys(manifest.routes)
    .filter((route) => /^\/services\/[^/]+$/.test(route))
    .sort();
  const details = Object.keys(manifest.routes)
    .filter((route) => /^\/research\/[^/]+$/.test(route))
    .sort();
  const papers = Object.keys(manifest.routes)
    .filter((route) => /^\/research\/[^/]+\/paper$/.test(route))
    .sort();
  assert.equal(services.length, 27, "service route inventory");
  assert.equal(details.length, 3, "research detail route inventory");
  assert.equal(papers.length, 3, "research paper route inventory");
  const routes = [...services, ...details, ...papers];
  const scenarios = [
    [chromium, "chromium-wide-dark", 1920, 1080, "dark", true, routes, true],
    [chromium, "chromium-desktop-light", 1440, 900, "light", true, routes, false],
    [chromium, "chromium-tablet-light", 768, 1024, "light", true, routes, false],
    [chromium, "chromium-small-mobile-light", 320, 760, "light", true, routes, true],
    [firefox, "firefox-desktop-dark", 1440, 900, "dark", true, routes, false],
    [webkit, "webkit-mobile-dark", 390, 844, "dark", true, routes, false],
    [
      firefox,
      "firefox-mobile-no-js",
      390,
      844,
      "light",
      false,
      ["/services/backend-development", "/services/website-development", ...details, ...papers],
      false,
    ],
  ];
  const focused = process.argv.includes("--firefox-probe");
  const matrix = focused
    ? scenarios
        .filter((scenario) => scenario[1] === "firefox-desktop-dark")
        .map((scenario) => [
          ...scenario.slice(0, 6),
          [...Object.keys(ALIASES), ...Object.values(ALIASES)],
          false,
        ])
    : scenarios;
  const expected = matrix.reduce((sum, scenario) => sum + scenario[6].length, 0);
  const records = [];
  const failures = [];
  const warmProbes = [];
  let checked = 0;
  let summary = null;
  const report = () =>
    fs.writeFileSync(
      path.join(output, "detail-layout-report.json"),
      JSON.stringify(
        {
          scope: focused ? "firefox-probe" : "full",
          expected,
          checked,
          failures,
          warmProbes,
          records,
          summary,
        },
        null,
        2,
      ),
    );
  for (const [
    engine,
    scenario,
    width,
    height,
    colorScheme,
    javaScriptEnabled,
    selected,
    axe,
  ] of matrix) {
    const folder = path.join(output, scenario);
    fs.mkdirSync(folder, { recursive: true });
    const browser = await engine.launch({ headless: true, timeout: 30000 });
    try {
      const contextOptions = {
        viewport: { width, height },
        colorScheme,
        javaScriptEnabled,
        reducedMotion: "reduce",
      };
      for (const route of selected) {
        checked++;
        console.log("CHECK", checked + "/" + expected, scenario, route);
        // A fresh context per route prevents previous aliases/canonical pages
        // from contaminating the cold-navigation contract with cached responses.
        const record = { scenario, route, issues: [], manual: [] };
        let context;
        try {
          context = await createContext(browser, contextOptions);
          const page = await context.newPage();
          const kind = await navigate(page, origin, route, record, expect);
          // Each lazy image is scrolled into view. No font-ready promise in no-JS.
          const images = page.locator("main#main-content img:visible");
          for (let index = 0; index < (await images.count()); index++) {
            const image = images.nth(index);
            await image.scrollIntoViewIfNeeded();
            await expect
              .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0), {
                timeout: 10000,
              })
              .toBe(true);
          }
          if (javaScriptEnabled) {
            await expect
              .poll(() => page.evaluate(() => document.fonts.status), { timeout: 6000 })
              .toBe("loaded");
          }
          record.geometry = await measure(page, kind);
          record.issues = validateMetrics(record.geometry);
          if (axe) {
            await auditAccessibility(page, AxeBuilder, record);
          }
          if (scenario === "chromium-wide-dark" || scenario === "chromium-small-mobile-light") {
            const name = route.slice(1).replaceAll("/", "--");
            const targets =
              kind === "service"
                ? [
                    ["hero", "[data-service-detail] > header"],
                    ["related", "[data-service-related-work]"],
                    ["approach", "#approach"],
                    ["cta", "[data-service-detail-cta]"],
                  ]
                : kind === "research"
                  ? [
                      ["hero", "[data-research-detail] > header"],
                      ["overview", "#research-overview"],
                      ["technologies", "#research-technologies"],
                      ["considerations", "[data-research-considerations]"],
                    ]
                  : [
                      ["preview", "[data-research-paper-access]"],
                      ["gate", "[data-locked-document]"],
                    ];
            record.screenshots = [];
            // Capture the actual initial viewport with the normal sticky header.
            // Axe may move focus; remove testing-only focus before capturing.
            await page.evaluate(() => document.activeElement?.blur?.());
            await returnToTop(page);
            const viewportName = name + "--viewport.jpg";
            await page.screenshot({
              path: path.join(folder, viewportName),
              type: "jpeg",
              quality: 70,
              timeout: 20000,
              animations: "disabled",
            });
            record.screenshots.push(viewportName);
            for (const [label, selector] of targets) {
              const target = page.locator(selector);
              assert.equal(
                await target.count(),
                1,
                "required screenshot target missing: " + selector,
              );
              const file = name + "--" + label + ".jpg";
              // Evidence-only stylesheet: prevent sticky chrome from obscuring
              // tall element screenshots. Geometry and axe were measured before
              // this, with the actual production styles and real sticky header.
              await target.screenshot({
                path: path.join(folder, file),
                type: "jpeg",
                quality: 70,
                timeout: 20000,
                animations: "disabled",
                style: ".portfolio-header { position: static !important; }",
              });
              record.screenshots.push(file);
            }
          }
        } catch (error) {
          record.issues.push(String(error));
        } finally {
          if (context) await context.close();
        }
        records.push(record);
        if (record.issues.length) {
          failures.push({ scenario, route, issues: record.issues });
          console.error("FAIL", scenario, route, record.issues.join("; "));
        } else console.log("PASS", scenario, route);
        report();
      }
      if (scenario === "firefox-desktop-dark") {
        const probes = await probeRepeatedRoutes(browser, origin, contextOptions, expect, records);
        warmProbes.push(...probes);
        failures.push(
          ...probes
            .filter((probe) => probe.issues.length)
            .map(({ scenario: name, route, issues }) => ({ scenario: name, route, issues })),
        );
        report();
      }
    } finally {
      await browser.close();
    }
  }
  report();
  const manual = records.reduce((sum, record) => sum + record.manual.length, 0);
  const manualNodes = records.reduce(
    (sum, record) => sum + record.manual.reduce((n, rule) => n + rule.nodes.length, 0),
    0,
  );
  const resolvedContrast = records.reduce(
    (sum, record) =>
      sum + (record.contrastRechecks || []).filter((item) => item.outcome === "pass").length,
    0,
  );
  const screenshots = records.reduce((sum, record) => sum + (record.screenshots || []).length, 0);
  const expectedScreenshots = focused
    ? 0
    : 2 * (services.length * 5 + details.length * 5 + papers.length * 3);
  const status =
    checked !== expected ||
    failures.length ||
    warmProbes.length !== 4 ||
    screenshots !== expectedScreenshots
      ? "not-accepted"
      : focused
        ? "focused-pass"
        : manualNodes
          ? "automated-pass-manual-review-pending"
          : "automated-pass-visual-review-pending";
  summary = {
    status,
    expected,
    checked,
    failures: failures.length,
    warmProbes: warmProbes.length,
    manual,
    manualNodes,
    resolvedContrast,
    screenshots,
    expectedScreenshots,
    output,
  };
  report();
  console.log("DETAIL_LAYOUT_RESULT", JSON.stringify(summary));
  if (status === "not-accepted") process.exitCode = 1;
}

if (process.argv.includes("--self-test")) {
  selfTest();
  diagnosticSelfTest();
} else if (process.argv.includes("--replay-report")) {
  const file = process.argv[process.argv.indexOf("--replay-report") + 1];
  const report = JSON.parse(fs.readFileSync(file, "utf8"));
  let tested = 0;
  for (const record of report.records) {
    if (!record.geometry) continue;
    assert.deepEqual(validateMetrics(record.geometry), [], record.scenario + " " + record.route);
    tested++;
  }
  assert.equal(tested, 204, "expected prior measured records");
  console.log("PASS: replayed all 204 recorded route geometries");
} else
  audit().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
