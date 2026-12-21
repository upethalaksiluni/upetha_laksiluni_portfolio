const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
// BATCH 40.3.1: immutable token probes plus independent responsive model.
const near = (a, b, tolerance = 1) =>
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance;

function expectedTokens(width, rem) {
  assert.ok(
    Number.isFinite(width) && width > 0 && Number.isFinite(rem) && rem > 0,
    "Invalid viewport or root font size",
  );
  const clamp = (min, preferred, max) => Math.min(max, Math.max(min, preferred));
  const vw = width / 100;
  return {
    gutter: clamp(rem, 3.2 * vw, 3 * rem),
    pagePadding: clamp(1.5 * rem, 3 * vw, 2.5 * rem),
    sectionGap: clamp(1.25 * rem, 3.2 * vw, 3 * rem),
    homePadding: clamp(1.75 * rem, 3.5 * vw, 3.5 * rem),
    headingGap: clamp(0.875 * rem, 1.6 * vw, 1.5 * rem),
    pageTitle: clamp(2 * rem, 1.5 * rem + 1.35 * vw, 3.25 * rem),
    sectionTitle: clamp(1.5 * rem, 1.25 * rem + 0.85 * vw, 2.25 * rem),
  };
}

function formatValue(value) {
  return Number.isFinite(value) ? value.toFixed(3) + "px" : String(value);
}

function mismatch(label, actual, expected, tolerance = 1) {
  return near(actual, expected, tolerance)
    ? null
    : label +
        ": actual " +
        formatValue(actual) +
        ", expected " +
        formatValue(expected) +
        " (tolerance " +
        tolerance +
        "px)";
}

// Keep the prior failed audit as evidence; this command is read-only.
function diagnose(file) {
  const report = JSON.parse(fs.readFileSync(file, "utf8"));
  const counts = new Map();
  const comparison = {
    oldProbeDisagrees: 0,
    measuredPageDisagrees: 0,
    bothDisagree: 0,
    neitherDisagrees: 0,
  };
  const examples = new Set();
  for (const entry of report.results || []) {
    if (!entry.error || !entry.metrics) continue;
    const m = entry.metrics;
    const width = m.innerWidth || m.viewport;
    const rem = m.rootFont || m.normalFont;
    if (!(width > 0 && rem > 0)) continue;
    const t = expectedTokens(width, rem);
    const probeMismatch = Object.keys(t).some((key) => !near(m.tokens?.[key], t[key]));
    const actualMismatch =
      !near(m.shell.paddingLeft, t.gutter) ||
      !near(m.shell.paddingRight, t.gutter) ||
      (entry.route !== "/" &&
        (!near(m.shell.paddingTop, t.pagePadding) ||
          !near(m.shell.paddingBottom, t.pagePadding) ||
          (!entry.route.endsWith("/paper") && !near(m.h1.fontSize, t.pageTitle)))) ||
      (entry.route === "/" &&
        m.homeSections?.some(
          (item) =>
            ["#home-projects", "#home-research", "#home-services", "#contact"].includes(
              item.selector,
            ) &&
            (!near(item.paddingTop, t.homePadding) || !near(item.paddingBottom, t.homePadding)),
        ));
    if (probeMismatch && actualMismatch) comparison.bothDisagree++;
    else if (probeMismatch) comparison.oldProbeDisagrees++;
    else if (actualMismatch) comparison.measuredPageDisagrees++;
    else comparison.neitherDisagrees++;
    const label = String(entry.error).split("\n")[0];
    counts.set(label, (counts.get(label) || 0) + 1);
    if (examples.has(label)) continue;
    examples.add(label);
    console.log(
      "PRIOR EVIDENCE",
      JSON.stringify({
        engine: entry.engine,
        scenario: entry.scenario,
        route: entry.route,
        error: label,
        width,
        rem,
        previousTokens: m.tokens,
        independentExpected: t,
        actual: {
          left: m.shell.paddingLeft,
          right: m.shell.paddingRight,
          top: m.shell.paddingTop,
          bottom: m.shell.paddingBottom,
          title: m.h1.fontSize,
          gap: m.shell.gap,
          home: m.homeSections?.map((item) => ({
            selector: item.selector,
            top: item.paddingTop,
            bottom: item.paddingBottom,
          })),
        },
      }),
    );
  }
  console.log("PRIOR_FAILURE_COUNTS", JSON.stringify(Object.fromEntries(counts)));
  console.log("PRIOR_MEASUREMENT_COMPARISON", JSON.stringify(comparison));
}

if (process.argv[2] === "--diagnose") {
  assert.ok(process.argv[3], "Provide existing report path");
  diagnose(process.argv[3]);
} else if (process.argv[2] === "--self-test") {
  selfTest();
} else {
  main();
}

function main() {
  const { chromium, firefox, webkit, expect } = require(
    require.resolve("@playwright/test", { paths: [process.cwd()] }),
  );

  const mode = process.env.PORTFOLIO_RHYTHM_MODE || "after";
  const port = Number(process.env.PORTFOLIO_TEST_PORT || 3000);
  const out = process.env.PORTFOLIO_RHYTHM_OUTPUT;
  assert.ok(out && ["before", "after"].includes(mode), "Set audit output and mode");
  const output = path.join(out, mode);
  fs.mkdirSync(output, { recursive: true });

  const manifest = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));
  const mainRoutes = [
    "/",
    "/about",
    "/experience",
    "/skills",
    "/projects",
    "/contributions",
    "/research",
    "/github",
    "/education",
    "/credentials",
    "/leadership",
    "/services",
    "/resume",
    "/privacy",
  ];
  const routes = [
    ...new Set([
      ...mainRoutes,
      ...Object.keys(manifest.routes).filter(
        (route) => route.startsWith("/") && !/^\/(?:_|404$|500$|api\/)/.test(route),
      ),
    ]),
  ].sort();
  const representatives = [...mainRoutes];
  for (const pattern of [
    /^\/projects\/[^/]+$/,
    /^\/research\/[^/]+$/,
    /^\/research\/[^/]+\/paper$/,
    /^\/services\/[^/]+$/,
  ]) {
    const sample = routes.find((route) => pattern.test(route));
    assert.ok(sample, "Missing representative static route: " + pattern);
    representatives.push(sample);
  }
  const scenarios = [
    ["large-dark", 1920, 1080, "dark", "dark", true],
    ["desktop-light", 1440, 900, "light", "light", true],
    ["laptop-system", 1280, 800, "system", "dark", true],
    ["tablet-system", 768, 1024, "system", "light", true],
    ["mobile-dark", 390, 844, "dark", "dark", true],
    ["small-mobile-light", 320, 760, "light", "light", true],
    ["mobile-no-js", 390, 844, "system", "dark", false],
  ];
  const secondaryScenarios = new Set([
    "desktop-light",
    "tablet-system",
    "small-mobile-light",
    "mobile-no-js",
  ]);
  const allRouteScenarios = new Set(["desktop-light", "small-mobile-light"]);
  const screenshotScenarios = new Set(["desktop-light", "tablet-system", "small-mobile-light"]);
  const results = [];
  const failures = [];
  const fontWarnings = [];
  let expected = 0;

  function shellSelector(route) {
    const map = {
      "/": "#hero",
      "/about": '[data-portfolio-section="about"]',
      "/experience": '[data-portfolio-section="experience"]',
      "/skills": '[data-portfolio-section="skills"]',
      "/projects": '[data-portfolio-section="projects"]',
      "/contributions": '[data-portfolio-section="contributions"]',
      "/research": '[data-portfolio-section="research"]',
      "/github": "[data-github-page]",
      "/education": "[data-education-page]",
      "/credentials": "[data-credentials-page]",
      "/leadership": "[data-leadership-page]",
      "/services": "[data-services-page]",
      "/resume": "[data-resume-catalogue]",
      "/privacy": "[data-privacy-page]",
    };
    if (map[route]) return map[route];
    if (/^\/projects\/[^/]+$/.test(route)) return "[data-project-case-study]";
    if (/^\/research\/[^/]+$/.test(route)) return "[data-research-detail]";
    if (/^\/research\/[^/]+\/paper$/.test(route))
      return 'article[aria-labelledby="paper-reader-title"]';
    if (/^\/services\/[^/]+$/.test(route)) return "[data-service-detail]";
    throw new Error("Unmapped public route: " + route);
  }

  async function measure(page, route) {
    return page.evaluate(
      ({ selector, home }) => {
        const main = document.querySelector("main#main-content");
        const shell = main.querySelector(selector);
        const h1 = main.querySelector("h1");
        if (!shell || !h1) throw new Error("Missing page shell or heading");
        const elementInfo = (element) => {
          const style = getComputedStyle(element);
          const bounds = element.getBoundingClientRect();
          const left = parseFloat(style.paddingLeft);
          const right = parseFloat(style.paddingRight);
          return {
            x: bounds.x,
            right: bounds.right,
            width: bounds.width,
            height: bounds.height,
            paddingLeft: left,
            paddingRight: right,
            paddingTop: parseFloat(style.paddingTop),
            paddingBottom: parseFloat(style.paddingBottom),
            contentLeft: bounds.x + left + parseFloat(style.borderLeftWidth),
            contentRight: bounds.right - right - parseFloat(style.borderRightWidth),
            gap: parseFloat(style.rowGap) || 0,
            display: style.display,
            maxWidth: style.maxWidth,
            fontSize: parseFloat(style.fontSize),
            lineHeight: parseFloat(style.lineHeight),
          };
        };
        const tokens = {};
        const tokensRaw = {};
        const rootStyle = getComputedStyle(document.documentElement);
        const rootFont = parseFloat(rootStyle.fontSize);
        for (const [key, variable] of [
          ["gutter", "--portfolio-page-gutter"],
          ["pagePadding", "--portfolio-page-padding"],
          ["sectionGap", "--portfolio-section-gap"],
          ["homePadding", "--portfolio-home-padding"],
          ["headingGap", "--portfolio-heading-gap"],
          ["pageTitle", "--portfolio-page-title"],
          ["sectionTitle", "--portfolio-section-title"],
        ]) {
          const raw = rootStyle.getPropertyValue(variable).trim();
          tokensRaw[key] = raw;
          if (!raw) {
            tokens[key] = null;
            continue;
          }
          // Set a separate probe BEFORE insertion so no previously resolved
          // declaration or running transition can affect the next measurement.
          const probe = document.createElement("div");
          const property = key.endsWith("Title") ? "font-size" : "padding-left";
          probe.style.setProperty("all", "initial", "important");
          probe.style.setProperty("position", "fixed", "important");
          probe.style.setProperty("visibility", "hidden", "important");
          probe.style.setProperty("pointer-events", "none", "important");
          probe.style.setProperty("transition", "none", "important");
          probe.style.setProperty("animation", "none", "important");
          probe.style.setProperty("top", "0", "important");
          probe.style.setProperty("left", "0", "important");
          probe.style.setProperty("width", "0", "important");
          probe.style.setProperty("height", "0", "important");
          probe.style.setProperty(property, raw, "important");
          document.body.appendChild(probe);
          try {
            tokens[key] = parseFloat(getComputedStyle(probe).getPropertyValue(property));
          } finally {
            probe.remove();
          }
        }
        const homeSections = home
          ? [
              "#hero",
              "#about",
              "#portfolio-overview > .portfolio-section-content",
              "#home-projects",
              "#home-research",
              "#home-services",
              "#contact",
            ].map((name) => {
              const node = main.querySelector(name);
              if (!node) throw new Error("Missing homepage section " + name);
              return { selector: name, ...elementInfo(node) };
            })
          : [];
        const headings = [
          ...main.querySelectorAll(".portfolio-section-title, #about-title:is(h2)"),
        ].map(elementInfo);
        const normalFont = parseFloat(getComputedStyle(document.body).fontSize);
        const explicitSections = [
          ...shell.querySelectorAll(":scope > section[aria-labelledby]:not(:first-child)"),
        ].map((section) => parseFloat(getComputedStyle(section).marginTop));
        const getGrid = (selector, cardSelector) => {
          const grid = main.querySelector(selector);
          if (!grid) return null;
          return [...grid.querySelectorAll(cardSelector)].map((card) => {
            const bounds = card.getBoundingClientRect();
            return { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height };
          });
        };
        return {
          viewport: document.documentElement.clientWidth,
          innerWidth: window.innerWidth,
          rootFont,
          tokensRaw,
          scrollWidth: document.documentElement.scrollWidth,
          main: elementInfo(main),
          shell: elementInfo(shell),
          h1: elementInfo(h1),
          tokens,
          normalFont,
          homeSections,
          headings,
          explicitSections,
          grids: [
            getGrid("[data-featured-projects]", "[data-project-card]"),
            getGrid("[data-project-results]", "[data-project-card]"),
            getGrid("[data-contribution-grid]", "[data-contribution-card]"),
          ].filter(Boolean),
        };
      },
      { selector: shellSelector(route), home: route === "/" },
    );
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

  async function run() {
    for (const [name, engine] of [
      ["chromium", chromium],
      ["firefox", firefox],
      ["webkit", webkit],
    ]) {
      const browser = await engine.launch({ headless: true });
      try {
        for (const [scenario, width, height, choice, scheme, js] of scenarios) {
          if (name !== "chromium" && !secondaryScenarios.has(scenario)) continue;
          const selected =
            name === "chromium" && allRouteScenarios.has(scenario) ? routes : representatives;
          expected += selected.length;
          const context = await browser.newContext({
            viewport: { width, height },
            colorScheme: scheme,
            reducedMotion: "reduce",
            javaScriptEnabled: js,
          });
          try {
            if (js)
              await context.addInitScript((preference) => {
                localStorage.setItem("upetha-portfolio-theme", preference);
                sessionStorage.setItem("upetha-portfolio-globe-intro-v1", "completed");
              }, choice);
            const page = await context.newPage();
            for (const route of selected) {
              const record = { engine: name, scenario, route };
              console.log("CHECK", mode, name, scenario, route);
              try {
                const response = await page.goto("http://127.0.0.1:" + port + route, {
                  waitUntil: "domcontentloaded",
                  timeout: 30000,
                });
                assert.ok(response?.ok(), "HTTP status " + response?.status());
                await expect(page.locator("main#main-content")).toBeVisible({ timeout: 15000 });
                if (js) {
                  await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
                  await expect(page.locator("html")).toHaveAttribute(
                    "data-theme-preference",
                    choice,
                  );
                  if (route === "/projects")
                    await expect(page.locator("[data-project-explorer]")).toHaveAttribute(
                      "data-hydrated",
                      "true",
                    );
                }
                record.fonts = await fonts(page, js);
                if (record.fonts === "timeout")
                  fontWarnings.push({ engine: name, scenario, route });
                record.metrics = await measure(page, route);
                if (mode === "after") {
                  record.violations = violations(route, record.metrics);
                  if (record.violations.length) {
                    record.initialViolations = record.violations;
                    // Allow a bounded interval for route/theme/CSS settling. No checks
                    // are waived; the final sample must satisfy every requirement.
                    for (const delay of [100, 300]) {
                      await page.waitForTimeout(delay);
                      record.metrics = await measure(page, route);
                      record.violations = violations(route, record.metrics);
                      if (!record.violations.length) {
                        console.log("SETTLED", name, scenario, route);
                        break;
                      }
                    }
                  }
                }
                if (
                  name === "chromium" &&
                  screenshotScenarios.has(scenario) &&
                  representatives.includes(route)
                ) {
                  const dir = path.join(output, name, scenario);
                  fs.mkdirSync(dir, { recursive: true });
                  const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "--");
                  await page.screenshot({
                    path: path.join(dir, slug + ".png"),
                    animations: "disabled",
                    timeout: 15000,
                  });
                }
                assert.ok(!record.violations?.length, record.violations?.join("\n"));
                console.log("PASS", name, scenario, route);
              } catch (error) {
                record.error = String(error.message || error);
                failures.push({ engine: name, scenario, route, error: record.error });
                console.error("FAIL", name, scenario, route, record.error);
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
  }
  const plannedChecks = 2 * routes.length + 13 * representatives.length;
  run()
    .catch((error) => {
      failures.push({ error: String(error.stack || error) });
    })
    .finally(() => {
      const report = {
        mode,
        routes: routes.length,
        representativeRoutes: representatives.length,
        checks: results.length,
        expected: plannedChecks,
        failures,
        fontWarnings,
        results,
      };
      fs.writeFileSync(
        path.join(output, "content-rhythm-report.json"),
        JSON.stringify(report, null, 2),
      );
      console.log(
        "CONTENT_RHYTHM_RESULT",
        JSON.stringify({
          mode,
          routes: routes.length,
          representativeRoutes: representatives.length,
          checks: results.length,
          expected: plannedChecks,
          failures: failures.length,
          fontWarnings: fontWarnings.length,
          output,
        }),
      );
      if (
        failures.length ||
        fontWarnings.length ||
        results.length !== plannedChecks ||
        expected !== plannedChecks
      )
        process.exitCode = 1;
    });
}

function violations(route, m) {
  const found = [];
  const t = expectedTokens(m.innerWidth, m.rootFont);
  const check = (condition, message) => {
    if (!condition) found.push(message);
  };
  const equal = (label, actual, expected, tolerance = 1) => {
    const message = mismatch(label, actual, expected, tolerance);
    if (message) found.push(message);
  };
  for (const [key, value] of Object.entries(t)) {
    check(Boolean(m.tokensRaw[key]), "Missing CSS token: " + key);
    equal("CSS token " + key, m.tokens[key], value);
  }
  check(
    m.scrollWidth <= m.viewport + 2,
    "Horizontal document overflow: " + m.scrollWidth + " > " + m.viewport,
  );
  check(m.shell.x >= m.main.x - 2 && m.shell.right <= m.main.right + 2, "Shell exceeds workspace");
  equal("Page left gutter", m.shell.paddingLeft, t.gutter);
  equal("Page right gutter", m.shell.paddingRight, t.gutter);
  check(m.normalFont >= 16, "Body text was reduced below 16 CSS px");
  if (route !== "/") {
    equal("Page top padding", m.shell.paddingTop, t.pagePadding);
    equal("Page bottom padding", m.shell.paddingBottom, t.pagePadding);
    if (!route.endsWith("/paper")) {
      equal("Page title scale", m.h1.fontSize, t.pageTitle);
      equal("Page title leading", m.h1.lineHeight, m.h1.fontSize * 1.15);
    }
    if (
      !["/privacy", "/experience", "/contributions"].includes(route) &&
      !route.endsWith("/paper")
    ) {
      equal("Section rhythm", m.shell.gap, t.sectionGap);
    }
    if (["/experience", "/contributions"].includes(route)) {
      check(m.explicitSections.length >= 2, "Missing editorial sections");
      m.explicitSections.forEach((gap, index) =>
        equal("Section margin " + index, gap, t.sectionGap),
      );
    }
  } else {
    check(m.homeSections.length === 7, "Missing homepage sections");
    const first = m.homeSections[0];
    for (const section of m.homeSections) {
      equal(section.selector + " left gutter", section.paddingLeft, t.gutter);
      equal(section.selector + " right gutter", section.paddingRight, t.gutter);
      equal(section.selector + " left content edge", section.contentLeft, first.contentLeft, 2);
      equal(section.selector + " right content edge", section.contentRight, first.contentRight, 2);
      if (
        ["#home-projects", "#home-research", "#home-services", "#contact"].includes(
          section.selector,
        )
      ) {
        equal(section.selector + " top padding", section.paddingTop, t.homePadding);
        equal(section.selector + " bottom padding", section.paddingBottom, t.homePadding);
      }
    }
    check(m.headings.length >= 5, "Missing homepage section headings");
    m.headings.forEach((heading, index) =>
      equal("Homepage heading " + index + " scale", heading.fontSize, t.sectionTitle),
    );
  }
  for (const grid of m.grids) {
    for (const [i, card] of grid.entries()) {
      for (const sibling of grid.slice(i + 1)) {
        if (!near(card.y, sibling.y, 2)) continue;
        equal("Card height", card.height, sibling.height, 2);
        equal("Card width", card.width, sibling.width, 2);
      }
    }
  }
  return found;
}

function selfTest() {
  // Real independent expected values at responsive boundaries.
  assert.deepEqual(expectedTokens(320, 16), {
    gutter: 16,
    pagePadding: 24,
    sectionGap: 20,
    homePadding: 28,
    headingGap: 14,
    pageTitle: 32,
    sectionTitle: 24,
  });
  const tablet = expectedTokens(768, 16);
  assert.ok(near(tablet.gutter, 24.576, 0.001));
  assert.ok(near(tablet.pageTitle, 34.368, 0.001));
  assert.equal(tablet.pagePadding, 24);
  assert.deepEqual(expectedTokens(1920, 16), {
    gutter: 48,
    pagePadding: 40,
    sectionGap: 48,
    homePadding: 56,
    headingGap: 24,
    pageTitle: 49.92,
    sectionTitle: 36,
  });
  const widths = [320, 390, 768, 1280, 1440, 1920];
  for (const width of widths) {
    const t = expectedTokens(width, 16);
    const valid = {
      viewport: width,
      innerWidth: width,
      rootFont: 16,
      scrollWidth: width,
      normalFont: 16,
      main: { x: 0, right: width },
      shell: {
        x: 0,
        right: width,
        paddingLeft: t.gutter,
        paddingRight: t.gutter,
        paddingTop: t.pagePadding,
        paddingBottom: t.pagePadding,
        gap: t.sectionGap,
      },
      h1: { fontSize: t.pageTitle, lineHeight: t.pageTitle * 1.15 },
      tokens: { ...t },
      tokensRaw: Object.fromEntries(Object.keys(t).map((key) => [key, "present"])),
      explicitSections: [],
      homeSections: [],
      headings: [],
      grids: [],
    };
    assert.deepEqual(violations("/resume", valid), []);
    const missing = { ...valid, tokensRaw: { ...valid.tokensRaw, pageTitle: "" } };
    assert.ok(violations("/resume", missing).includes("Missing CSS token: pageTitle"));
    const home = {
      ...valid,
      homeSections: [
        "#hero",
        "#about",
        "#portfolio-overview > .portfolio-section-content",
        "#home-projects",
        "#home-research",
        "#home-services",
        "#contact",
      ].map((selector) => ({
        selector,
        paddingLeft: t.gutter,
        paddingRight: t.gutter,
        paddingTop: t.homePadding,
        paddingBottom: t.homePadding,
        contentLeft: t.gutter,
        contentRight: width - t.gutter,
      })),
      headings: Array.from({ length: 5 }, () => ({ fontSize: t.sectionTitle })),
    };
    assert.deepEqual(violations("/", home), []);
    home.homeSections[3].paddingTop += 6;
    assert.ok(
      violations("/", home).some((issue) => issue.startsWith("#home-projects top padding")),
    );
    const stale = {
      ...valid,
      tokens: Object.fromEntries(Object.keys(t).map((key) => [key, t.gutter])),
    };
    assert.ok(violations("/resume", stale).some((issue) => issue.startsWith("CSS token ")));
    const wrong = { ...valid, shell: { ...valid.shell, paddingTop: t.pagePadding + 8 } };
    assert.ok(violations("/resume", wrong).some((issue) => issue.startsWith("Page top padding")));
    const overflow = { ...valid, scrollWidth: width + 10 };
    assert.ok(
      violations("/resume", overflow).some((issue) =>
        issue.startsWith("Horizontal document overflow"),
      ),
    );
    const title = { ...valid, h1: { ...valid.h1, fontSize: t.pageTitle + 8 } };
    assert.ok(violations("/resume", title).some((issue) => issue.startsWith("Page title scale")));
    const row = {
      ...valid,
      grids: [
        [
          { y: 0, width: 100, height: 100 },
          { y: 0, width: 100, height: 120 },
        ],
      ],
    };
    assert.ok(violations("/projects", row).some((issue) => issue.startsWith("Card height")));
  }
  console.log("PASS: independent token model and strict failure-detection self-tests (6 widths).");
}
