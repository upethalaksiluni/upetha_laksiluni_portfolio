"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const MAIN = [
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
const FAMILIES = [
  [/^\/projects\/[^/]+$/, 5],
  [/^\/research\/[^/]+$/, 3],
  [/^\/research\/[^/]+\/paper$/, 3],
  [/^\/services\/[^/]+$/, 27],
];
const ENGINES = ["chromium", "firefox", "webkit"];
const SCENARIOS = [
  {
    name: "large-dark",
    width: 1920,
    height: 1080,
    theme: "dark",
    scheme: "dark",
    js: true,
    axe: true,
  },
  {
    name: "desktop-light",
    width: 1440,
    height: 900,
    theme: "light",
    scheme: "light",
    js: true,
    axe: true,
  },
  {
    name: "laptop-system",
    width: 1280,
    height: 800,
    theme: "system",
    scheme: "dark",
    js: true,
    axe: false,
  },
  {
    name: "tablet-system",
    width: 768,
    height: 1024,
    theme: "system",
    scheme: "light",
    js: true,
    axe: false,
  },
  {
    name: "mobile-dark",
    width: 390,
    height: 844,
    theme: "dark",
    scheme: "dark",
    js: true,
    axe: true,
  },
  {
    name: "small-mobile-light",
    width: 320,
    height: 760,
    theme: "light",
    scheme: "light",
    js: true,
    axe: true,
  },
  {
    name: "mobile-no-js",
    width: 390,
    height: 844,
    theme: "dark",
    scheme: "dark",
    js: false,
    axe: false,
  },
];
const FULL = new Set(["large-dark", "desktop-light", "mobile-dark", "small-mobile-light"]);
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Exactly the two compatibility routes in content/services/catalogue.ts.
// The canonical destinations are audited in their own right as well.
const LEGACY_SERVICE_ROUTES = new Map([
  ["/services/quality-deployment-support", "/services/software-quality-assurance"],
  ["/services/technical-analysis-planning", "/services/business-analysis"],
]);

function verifiedRoute(requested, finalURL, origin) {
  const canonical = LEGACY_SERVICE_ROUTES.get(requested) ?? requested;
  assert.equal(finalURL, origin + canonical, "Unexpected navigation destination for " + requested);
  return canonical;
}

function verifyRedirectHop(requested, previous, origin) {
  const canonical = LEGACY_SERVICE_ROUTES.get(requested);
  assert.ok(canonical, "Unexpected HTTP redirect on canonical URL " + requested);
  assert.equal(previous.url, origin + requested, "Redirect request URL mismatch");
  assert.equal(previous.hasEarlierHop, false, "Unexpected multiple HTTP redirects");
  assert.equal(previous.status, 308, "Legacy redirect must be permanent (HTTP 308)");
  assert.ok(previous.location, "Legacy redirect missing Location");
  assert.equal(
    new URL(previous.location, previous.url).href,
    origin + canonical,
    "Legacy redirect Location mismatch",
  );
}

function inventory(manifest) {
  assert.ok(
    manifest && manifest.routes && typeof manifest.routes === "object",
    "Invalid Next.js prerender manifest",
  );
  const staticRoutes = Object.keys(manifest.routes).filter(
    (route) => route.startsWith("/") && !/^\/(?:_|404$|500$|api\/)/.test(route),
  );
  for (const route of MAIN)
    assert.ok(staticRoutes.includes(route), "Missing production route: " + route);
  const sample = [...MAIN];
  for (const [pattern, expected] of FAMILIES) {
    const group = staticRoutes.filter((route) => pattern.test(route)).sort();
    assert.equal(group.length, expected, "Unexpected static route count for " + pattern);
    sample.push(group[0]);
  }
  const routes = [...new Set(staticRoutes)].sort();
  assert.equal(routes.length, 52, "Production route inventory differs from Batch 40.4.1");
  for (const [alias, canonical] of LEGACY_SERVICE_ROUTES) {
    assert.ok(routes.includes(alias), "Missing legacy service route: " + alias);
    assert.ok(routes.includes(canonical), "Missing canonical service route: " + canonical);
  }
  assert.equal(sample.length, 18);
  return { routes, sample };
}

function plan(inventoryData, engineFilter, scenarioFilter, smoke) {
  const jobs = [];
  for (const engine of ENGINES) {
    if (engineFilter && engine !== engineFilter) continue;
    for (const scenario of SCENARIOS) {
      if (scenarioFilter && scenario.name !== scenarioFilter) continue;
      if (
        smoke &&
        (engine !== "chromium" || !["large-dark", "small-mobile-light"].includes(scenario.name))
      )
        continue;
      const fullRoutes = engine === "chromium" && FULL.has(scenario.name);
      const selected = smoke
        ? ["/", "/resume", "/github"]
        : fullRoutes
          ? inventoryData.routes
          : inventoryData.sample;
      // Full Chromium coverage in both themes; extra Chromium widths retain DOM,
      // keyboard and screenshot checks. Other browsers scan representative pages.
      const axe =
        scenario.axe &&
        (engine !== "chromium" ||
          ["large-dark", "small-mobile-light"].includes(scenario.name) ||
          smoke);
      for (const route of selected) jobs.push({ engine, scenario, route, axe });
    }
  }
  assert.ok(jobs.length, "No audit jobs selected");
  return jobs;
}

function issuesFor(metrics, route, scenario) {
  const issues = [];
  if (!metrics.title.trim()) issues.push("Missing document title");
  if (!metrics.lang.trim()) issues.push("Missing document language");
  if (metrics.mainCount !== 1 || !metrics.mainVisible)
    issues.push("Expected exactly one visible main landmark");
  if (metrics.h1.length !== 1 || !metrics.h1[0]?.trim())
    issues.push("Expected exactly one nonempty visible main H1");
  if (metrics.scrollWidth > metrics.viewport + 1)
    issues.push("Horizontal overflow: " + metrics.scrollWidth + " > " + metrics.viewport);
  if (metrics.imagesWithoutAlt.length)
    issues.push("Images without alt attributes: " + metrics.imagesWithoutAlt.join(", "));
  if (metrics.brokenImages.length)
    issues.push("Loaded images failed to decode: " + metrics.brokenImages.join(", "));
  if (metrics.galleryErrors)
    issues.push("Gallery reports image load failure: " + metrics.galleryErrors);
  if (scenario.js && (metrics.theme !== scenario.scheme || metrics.preference !== scenario.theme))
    issues.push("Theme state mismatch");
  if (scenario.js && metrics.motion !== "reduced")
    issues.push("Reduced-motion preference not applied");
  if (route === "/resume" && metrics.pdfs.length !== 19)
    issues.push("Expected 19 distinct local resume PDFs, got " + metrics.pdfs.length);
  if (route === "/resume" && !metrics.resumeArtwork)
    issues.push("General resume artwork missing or hidden");
  return issues;
}

function assetURL(raw, origin) {
  if (!raw) return null;
  let url;
  try {
    url = new URL(raw, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  if (url.pathname === "/_next/image") {
    const original = url.searchParams.get("url");
    if (!original) return null;
    try {
      url = new URL(original, origin);
    } catch {
      return null;
    }
    if (url.origin !== origin) return null;
  }
  if (!/^\/(?:images|documents)\//.test(url.pathname)) return null;
  url.hash = "";
  return url.href;
}

async function within(operation, ms, label) {
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(operation),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(label + " exceeded " + ms + "ms")), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function collect(page) {
  return within(
    () =>
      page.evaluate(() => {
        const root = document.documentElement;
        const visual = (el) => {
          const bounds = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return (
            bounds.width > 0 &&
            bounds.height > 0 &&
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            !el.closest("[hidden]")
          );
        };
        const shown = (el) => visual(el) && !el.closest("[inert],[aria-hidden='true']");
        const main = document.querySelector("main#main-content");
        const images = Array.from(document.querySelectorAll("img")).filter(visual);
        const anchors = Array.from(document.querySelectorAll("a[href]")).filter(shown);
        const hrefs = anchors.map((el) => el.href);
        const pdfs = [
          ...new Set(
            hrefs
              .filter((href) => {
                try {
                  const url = new URL(href);
                  return (
                    url.origin === location.origin &&
                    /^\/documents\/resumes\/[^/]+\.pdf$/i.test(url.pathname)
                  );
                } catch {
                  return false;
                }
              })
              .map((href) => new URL(href).pathname),
          ),
        ];
        const headings = Array.from(main?.querySelectorAll("h1,h2,h3,h4,h5,h6") || []).filter(
          shown,
        );
        const headingOutline = headings.map((el) => ({
          level: Number(el.tagName[1]),
          text: el.textContent.trim().slice(0, 200),
        }));
        const headingJumps = headingOutline.filter(
          (item, index) => index > 0 && item.level > headingOutline[index - 1].level + 1,
        );
        const imageURLs = [
          ...new Set(
            images.flatMap((el) => [el.getAttribute("src"), el.currentSrc]).filter(Boolean),
          ),
        ];
        return {
          title: document.title,
          lang: root.lang,
          theme: root.dataset.theme,
          preference: root.dataset.themePreference,
          motion: root.dataset.motion,
          mainCount: document.querySelectorAll("main").length,
          mainVisible: !!main && shown(main),
          h1: headingOutline.filter((item) => item.level === 1).map((item) => item.text),
          viewport: root.clientWidth,
          scrollWidth: root.scrollWidth,
          fontStatus: document.fonts?.status || "unsupported",
          imagesWithoutAlt: images
            .filter((el) => !el.hasAttribute("alt"))
            .map((el) => el.getAttribute("src") || "(no src)"),
          brokenImages: images
            .filter((el) => el.complete && el.naturalWidth === 0 && el.currentSrc)
            .map((el) => el.currentSrc),
          imageURLs,
          hrefs,
          pdfs,
          headingJumps,
          galleryErrors: Array.from(
            document.querySelectorAll('[data-gallery-image-state="error"]'),
          ).filter(visual).length,
          resumeArtwork: images.some(
            (el) =>
              el.closest("[data-general-resume-image]") &&
              (el.getAttribute("src") || "").includes("resume_image1.png"),
          ),
        };
      }),
    10000,
    "Document metrics",
  );
}

async function fonts(page, js) {
  if (!js) return "not-waited-no-js";
  try {
    return await within(
      () => page.evaluate(() => document.fonts.ready.then(() => "ready")),
      5000,
      "Font readiness",
    );
  } catch (error) {
    if (String(error.message).includes("Font readiness exceeded")) return "timeout";
    throw error;
  }
}

function summarizeRule(rule) {
  return {
    id: rule.id,
    impact: rule.impact,
    help: rule.help,
    helpUrl: rule.helpUrl,
    nodes: rule.nodes.map((node) => ({
      target: node.target,
      failureSummary: node.failureSummary || null,
    })),
  };
}

async function keyboardSkip(page, expect) {
  const skip = page.getByRole("link", { name: "Skip to main content", exact: true });
  await expect(skip).toHaveAttribute("href", "#main-content");
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  const focus = await within(
    () =>
      skip.evaluate((el) => {
        const style = getComputedStyle(el);
        const bounds = el.getBoundingClientRect();
        return {
          outline: style.outlineStyle,
          outlineWidth: parseFloat(style.outlineWidth),
          x: bounds.x,
          y: bounds.y,
          right: bounds.right,
          bottom: bounds.bottom,
          viewportWidth: innerWidth,
          viewportHeight: innerHeight,
        };
      }),
    5000,
    "Keyboard focus bounds",
  );
  assert.ok(focus.outline !== "none" && focus.outlineWidth > 0, "Skip link focus outline missing");
  assert.ok(
    focus.x >= 0 &&
      focus.y >= 0 &&
      focus.right <= focus.viewportWidth + 1 &&
      focus.bottom <= focus.viewportHeight + 1,
    "Focused skip link is clipped or off screen",
  );
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  return focus;
}

async function checkAsset(request, url, cache) {
  if (cache.has(url)) return cache.get(url);
  const result = { url };
  let response;
  try {
    response = await request.head(url, { timeout: 12000, maxRedirects: 0 });
    result.status = response.status();
    result.type = response.headers()["content-type"] || "";
    result.ok =
      response.ok() &&
      (/\/documents\//.test(new URL(url).pathname)
        ? /application\/pdf/i.test(result.type) || !/\.pdf$/i.test(new URL(url).pathname)
        : /^image\//i.test(result.type));
    if (!result.ok) result.error = "Asset response or MIME type is invalid";
  } catch (error) {
    result.ok = false;
    result.error = String(error.message || error);
  } finally {
    if (response) await response.dispose();
  }
  cache.set(url, result);
  return result;
}

async function main() {
  const { chromium, firefox, webkit, expect, request } = require("@playwright/test");
  const { AxeBuilder } = require("@axe-core/playwright");
  const port = Number(process.env.PORTFOLIO_TEST_PORT || 3000);
  assert.ok(Number.isInteger(port) && port >= 1 && port <= 65535, "Invalid port");
  const origin = "http://127.0.0.1:" + port;
  const base = process.env.PORTFOLIO_FINAL_OUTPUT;
  assert.ok(base, "Set PORTFOLIO_FINAL_OUTPUT");
  const engineFilter = process.env.PORTFOLIO_FINAL_ENGINE || "";
  const scenarioFilter = process.env.PORTFOLIO_FINAL_SCENARIO || "";
  const smoke = process.argv[2] === "--smoke";
  assert.ok(!engineFilter || ENGINES.includes(engineFilter), "Unknown browser filter");
  assert.ok(
    !scenarioFilter || SCENARIOS.some((entry) => entry.name === scenarioFilter),
    "Unknown scenario filter",
  );
  const info = inventory(JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8")));
  const jobs = plan(info, engineFilter, scenarioFilter, smoke);
  const output = path.resolve(base);
  fs.mkdirSync(output, { recursive: true });
  const reportPath = path.join(output, "final-visual-report.json");
  assert.ok(
    !fs.existsSync(reportPath),
    "Output report already exists; use a fresh output directory",
  );
  const scope = smoke ? "smoke" : engineFilter || scenarioFilter ? "focused" : "full";
  const report = {
    schemaVersion: 1,
    status: "running",
    scope,
    started: new Date().toISOString(),
    routes: info.routes,
    expected: jobs.length,
    expectedAxe: jobs.filter((job) => job.axe).length,
    expectedKeyboard: jobs.filter((job) => ["/", "/resume"].includes(job.route)).length,
    expectedViewportScreenshots: jobs.filter((job) => job.engine === "chromium" && job.scenario.js)
      .length,
    results: [],
    failures: [],
    fontWarnings: [],
    manualReview: [],
    assetResults: [],
    screenshots: [],
    browserVersions: {},
  };
  const cache = new Map();
  const save = () => {
    report.assetResults = [...cache.values()];
    const temp = reportPath + ".tmp";
    fs.writeFileSync(temp, JSON.stringify(report, null, 2));
    fs.renameSync(temp, reportPath);
  };
  save();
  const engines = { chromium, firefox, webkit };
  let http;
  try {
    http = await request.newContext({ baseURL: origin, timeout: 12000 });
    const health = await http.get("/");
    try {
      assert.ok(health.ok(), "Production server HTTP " + health.status());
    } finally {
      await health.dispose();
    }
    for (const engine of ENGINES) {
      const engineJobs = jobs.filter((job) => job.engine === engine);
      if (!engineJobs.length) continue;
      console.log("START BROWSER:", engine);
      const browser = await engines[engine].launch({ headless: true, timeout: 30000 });
      report.browserVersions[engine] = browser.version();
      try {
        for (const scenario of SCENARIOS) {
          const selected = engineJobs.filter((job) => job.scenario === scenario);
          if (!selected.length) continue;
          console.log("START SCENARIO:", engine, scenario.name, selected.length, "routes");
          const context = await browser.newContext({
            viewport: { width: scenario.width, height: scenario.height },
            colorScheme: scenario.scheme,
            reducedMotion: "reduce",
            javaScriptEnabled: scenario.js,
          });
          try {
            if (scenario.js)
              await context.addInitScript((theme) => {
                localStorage.setItem("upetha-portfolio-theme", theme);
                localStorage.setItem("upetha-portfolio-animation", "system");
              }, scenario.theme);
            for (const job of selected) {
              const record = {
                engine,
                scenario: scenario.name,
                route: job.route,
                axeRequired: job.axe,
                issues: [],
                runtimeErrors: [],
              };
              console.log(
                "CHECK:",
                report.results.length + 1,
                "/",
                report.expected,
                engine,
                scenario.name,
                job.route,
              );
              let page;
              try {
                page = await within(() => context.newPage(), 15000, "Create page");
                page.setDefaultTimeout(10000);
                page.on("pageerror", (error) =>
                  record.runtimeErrors.push(String(error.message || error)),
                );
                page.on("crash", () => record.runtimeErrors.push("Page crashed"));
                const response = await page.goto(origin + job.route, {
                  waitUntil: "domcontentloaded",
                  timeout: 30000,
                });
                assert.ok(response?.ok(), "Unexpected page HTTP status: " + response?.status());
                const resolvedRoute = verifiedRoute(job.route, page.url(), origin);
                assert.equal(
                  response.url(),
                  origin + resolvedRoute,
                  "Navigation response URL mismatch",
                );
                record.resolvedRoute = resolvedRoute;
                record.redirect = resolvedRoute !== job.route;
                const priorRequest = response.request().redirectedFrom();
                if (priorRequest) {
                  const priorResponse = await within(
                    () => priorRequest.response(),
                    10000,
                    "Read redirect response",
                  );
                  assert.ok(priorResponse, "Redirect response is missing");
                  const hop = {
                    url: priorRequest.url(),
                    hasEarlierHop: Boolean(priorRequest.redirectedFrom()),
                    status: priorResponse.status(),
                    location: priorResponse.headers().location,
                  };
                  record.redirectHop = hop;
                  verifyRedirectHop(job.route, hop, origin);
                }
                if (record.redirect) {
                  // Even when a browser reuses a cached redirect, verify the
                  // actual canonical service identity, not just the URL.
                  await expect(page.locator("[data-service-detail]")).toHaveAttribute(
                    "data-service-detail",
                    resolvedRoute.split("/").pop(),
                  );
                  console.log("PASS LEGACY REDIRECT:", job.route, "->", resolvedRoute);
                }
                await expect(page.locator("main#main-content")).toBeVisible();
                if (scenario.js) {
                  await expect(page.locator("html")).toHaveAttribute("data-theme", scenario.scheme);
                  await expect(page.locator("html")).toHaveAttribute(
                    "data-theme-preference",
                    scenario.theme,
                  );
                  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
                  await expect(page.locator('.theme-switcher[data-hydrated="true"]')).toBeVisible({
                    timeout: 10000,
                  });
                  await page
                    .locator("[data-globe-intro]")
                    .waitFor({ state: "detached", timeout: 15000 });
                }
                record.fonts = await fonts(page, scenario.js);
                if (record.fonts === "timeout") {
                  report.fontWarnings.push({ engine, scenario: scenario.name, route: job.route });
                }
                record.metrics = await collect(page);
                record.issues.push(...issuesFor(record.metrics, job.route, scenario));
                if (record.metrics.headingJumps.length)
                  report.manualReview.push({
                    engine,
                    scenario: scenario.name,
                    route: job.route,
                    kind: "heading-outline",
                    items: record.metrics.headingJumps,
                  });
                for (const href of new Set(record.metrics.hrefs)) {
                  let url;
                  try {
                    url = new URL(href);
                  } catch {
                    record.issues.push("Malformed link: " + href);
                    continue;
                  }
                  if (
                    url.origin !== origin ||
                    /^\/(?:images|documents|fonts|icons|media|_next)\//.test(url.pathname)
                  )
                    continue;
                  if (!info.routes.includes(url.pathname.replace(/\/$/, "") || "/"))
                    record.issues.push(
                      "Internal link targets an unknown public route: " + url.pathname,
                    );
                }
                const urls = new Set(
                  [
                    ...record.metrics.imageURLs,
                    ...record.metrics.hrefs.filter((href) => {
                      try {
                        return /^\/documents\//.test(new URL(href).pathname);
                      } catch {
                        return false;
                      }
                    }),
                  ]
                    .map((url) => assetURL(url, origin))
                    .filter(Boolean),
                );
                for (const url of urls) {
                  const asset = await checkAsset(http, url, cache);
                  if (!asset.ok)
                    record.issues.push(
                      "Local media/document failed: " +
                        new URL(url).pathname +
                        " (" +
                        (asset.status || asset.error) +
                        ")",
                    );
                }
                record.metrics.imageCount = record.metrics.imageURLs.length;
                record.metrics.linkCount = record.metrics.hrefs.length;
                delete record.metrics.imageURLs;
                delete record.metrics.hrefs;
                // Take the viewport image before keyboard focus changes.
                if (engine === "chromium" && scenario.js && record.fonts !== "timeout") {
                  const dir = path.join(output, "screenshots", scenario.name);
                  fs.mkdirSync(dir, { recursive: true });
                  const file = path.join(
                    dir,
                    (job.route.slice(1).replaceAll("/", "--") || "home") + ".png",
                  );
                  await page.screenshot({ path: file, animations: "disabled", timeout: 20000 });
                  report.screenshots.push(path.relative(output, file));
                  record.viewportScreenshot = path.relative(output, file);
                }
                if (job.route === "/" || job.route === "/resume")
                  record.skipLink = await keyboardSkip(page, expect);
                if (job.axe) {
                  console.log("  AXE:", job.route);
                  const result = await within(
                    () => new AxeBuilder({ page }).withTags(TAGS).analyze(),
                    60000,
                    "axe accessibility scan",
                  );
                  record.axe = {
                    version: result.testEngine?.version,
                    passedRules: result.passes.length,
                    violations: result.violations.map(summarizeRule),
                    incomplete: result.incomplete.map(summarizeRule),
                  };
                  if (!record.axe.passedRules)
                    record.issues.push("axe produced no passing rules; invalid scan");
                  for (const rule of record.axe.violations)
                    record.issues.push(
                      "axe " + rule.id + " (" + rule.nodes.length + " affected node(s))",
                    );
                  if (record.axe.incomplete.length)
                    report.manualReview.push({
                      engine,
                      scenario: scenario.name,
                      route: job.route,
                      kind: "axe-incomplete",
                      ruleIds: record.axe.incomplete.map((rule) => rule.id),
                    });
                }
                // Capture the screenshot-specific sections for manual inspection.
                // No JavaScript-disabled screenshots: Playwright may itself wait for fonts.
                if (
                  engine === "chromium" &&
                  ["desktop-light", "mobile-dark"].includes(scenario.name) &&
                  record.fonts !== "timeout"
                ) {
                  const targets = [];
                  if (job.route === "/")
                    targets.push(
                      ["hero", "#hero"],
                      ["services", "#home-services"],
                      ["contact", "#contact"],
                      ["footer", ".portfolio-footer"],
                    );
                  if (job.route === "/resume")
                    targets.push(["general-resume", 'section[aria-labelledby="general-cv-title"]']);
                  if (/^\/research\/[^/]+$/.test(job.route))
                    targets.push(
                      ["overview", "#research-overview"],
                      ["gallery", "[data-research-gallery]"],
                    );
                  if (/^\/projects\/[^/]+$/.test(job.route))
                    targets.push(["gallery", "[data-project-gallery]"]);
                  for (const [label, selector] of targets) {
                    const part = page.locator(selector);
                    // Optional sections/galleries may legitimately be absent.
                    if ((await part.count()) !== 1 || !(await part.isVisible())) continue;
                    const relative = path.join(
                      "screenshots",
                      scenario.name,
                      (job.route.slice(1).replaceAll("/", "--") || "home") + "--" + label + ".png",
                    );
                    await part.screenshot({
                      path: path.join(output, relative),
                      animations: "disabled",
                      timeout: 20000,
                    });
                    report.screenshots.push(relative);
                  }
                }
                const lateGalleryErrors = await within(
                  () => page.locator('[data-gallery-image-state="error"]:visible').count(),
                  5000,
                  "Final gallery status",
                );
                if (lateGalleryErrors > record.metrics.galleryErrors)
                  record.issues.push(
                    "Gallery image error appeared after visual checks: " + lateGalleryErrors,
                  );
              } catch (error) {
                record.issues.push(String(error.message || error));
              } finally {
                if (page) {
                  try {
                    await within(() => page.close(), 15000, "Page cleanup");
                  } catch (error) {
                    record.issues.push(String(error.message || error));
                  }
                }
              }
              if (record.runtimeErrors.length)
                record.issues.push("Page runtime error(s): " + record.runtimeErrors.join("; "));
              record.status = record.issues.length ? "fail" : "pass";
              report.results.push(record);
              if (record.issues.length) {
                report.failures.push({
                  engine,
                  scenario: scenario.name,
                  route: job.route,
                  issues: record.issues,
                });
                console.error("FAIL:", engine, scenario.name, job.route, record.issues.join("; "));
              } else console.log("PASS:", engine, scenario.name, job.route);
              save();
              if (!browser.isConnected())
                throw new Error("Browser disconnected during audit: " + engine);
            }
          } finally {
            await within(() => context.close(), 15000, "Context cleanup");
          }
        }
      } finally {
        await within(() => browser.close(), 15000, "Browser cleanup");
      }
    }
  } catch (error) {
    report.failures.push({ error: String(error.stack || error) });
  } finally {
    if (http) {
      try {
        await within(() => http.dispose(), 15000, "HTTP cleanup");
      } catch (error) {
        report.failures.push({ error: String(error.message || error) });
      }
    }
    report.checks = report.results.length;
    report.axeChecks = report.results.filter((record) => record.axe).length;
    report.keyboardChecks = report.results.filter((record) => record.skipLink).length;
    report.viewportScreenshots = report.results.filter(
      (record) => record.viewportScreenshot,
    ).length;
    if (
      report.keyboardChecks !== report.expectedKeyboard ||
      report.viewportScreenshots !== report.expectedViewportScreenshots
    )
      report.failures.push({ error: "Incomplete keyboard or viewport screenshot inventory" });
    if (report.checks !== report.expected || report.axeChecks !== report.expectedAxe)
      report.failures.push({ error: "Incomplete route or axe scan inventory" });
    if (
      new Set(
        report.results.map((record) => [record.engine, record.scenario, record.route].join("|")),
      ).size !== report.checks
    )
      report.failures.push({ error: "Duplicate route checks" });
    report.status =
      report.failures.length || report.fontWarnings.length
        ? "not-accepted"
        : "automated-pass-manual-review-pending";
    report.finished = new Date().toISOString();
    save();
    console.log(
      "FINAL_VISUAL_RESULT",
      JSON.stringify({
        scope,
        status: report.status,
        routes: info.routes.length,
        checks: report.checks,
        expected: report.expected,
        axeChecks: report.axeChecks,
        expectedAxe: report.expectedAxe,
        keyboardChecks: report.keyboardChecks,
        failures: report.failures.length,
        fontWarnings: report.fontWarnings.length,
        manualReview: report.manualReview.length,
        localAssets: cache.size,
        screenshots: report.screenshots.length,
        report: reportPath,
      }),
    );
    if (report.status === "not-accepted") process.exitCode = 1;
  }
}

function selfTest() {
  const entries = [
    ...MAIN,
    ...FAMILIES.flatMap(([pattern, count]) =>
      Array.from({ length: count }, (_, index) => {
        const text = String(pattern);
        const prefix = text.includes("projects")
          ? "projects"
          : text.includes("services")
            ? "services"
            : "research";
        return "/" + prefix + "/item-" + index + (text.includes("paper") ? "/paper" : "");
      }),
    ),
  ];
  entries.splice(
    entries.indexOf("/services/item-0"),
    4,
    ...LEGACY_SERVICE_ROUTES.keys(),
    ...LEGACY_SERVICE_ROUTES.values(),
  );
  const manifest = { routes: Object.fromEntries(entries.map((route) => [route, {}])) };
  const data = inventory(manifest);
  const full = plan(data, "", "", false);
  assert.equal(full.length, 514);
  assert.equal(full.filter((job) => job.axe).length, 248);
  assert.equal(plan(data, "", "", true).length, 6);
  assert.equal(plan(data, "firefox", "mobile-no-js", false).length, 18);
  assert.equal(plan(data, "firefox", "mobile-no-js", false).filter((job) => job.axe).length, 0);
  assert.equal(
    new Set(full.map((job) => [job.engine, job.scenario.name, job.route].join("|"))).size,
    full.length,
  );
  assert.throws(() => inventory({ routes: {} }));
  const good = {
    title: "Title",
    lang: "en",
    mainCount: 1,
    mainVisible: true,
    h1: ["Heading"],
    viewport: 320,
    scrollWidth: 320,
    imagesWithoutAlt: [],
    brokenImages: [],
    theme: "light",
    preference: "light",
    motion: "reduced",
    pdfs: [],
  };
  assert.deepEqual(issuesFor(good, "/", SCENARIOS[1]), []);
  assert.ok(
    issuesFor(
      { ...good, scrollWidth: 330, h1: [], brokenImages: ["/images/broken.png"] },
      "/",
      SCENARIOS[1],
    ).length === 3,
  );
  assert.ok(issuesFor(good, "/resume", SCENARIOS[1]).some((issue) => issue.includes("19")));
  assert.equal(
    assetURL(
      "/_next/image?url=%2Fimages%2Fresume%2Fresume_image1.png&w=640&q=75",
      "http://127.0.0.1:3000",
    ),
    "http://127.0.0.1:3000/images/resume/resume_image1.png",
  );
  assert.equal(assetURL("https://example.com/images/other.png", "http://127.0.0.1:3000"), null);
  const testOrigin = "http://127.0.0.1:3000";
  for (const [alias, canonical] of LEGACY_SERVICE_ROUTES) {
    assert.equal(verifiedRoute(alias, testOrigin + canonical, testOrigin), canonical);
    assert.equal(verifiedRoute(canonical, testOrigin + canonical, testOrigin), canonical);
    assert.throws(() => verifiedRoute(alias, testOrigin + alias, testOrigin));
    assert.throws(() => verifiedRoute(alias, "https://example.com" + canonical, testOrigin));
    assert.throws(() => verifiedRoute(alias, testOrigin + canonical + "?unexpected=1", testOrigin));
    assert.throws(() =>
      verifiedRoute(alias, testOrigin + "/services/website-development", testOrigin),
    );
    const hop = { url: testOrigin + alias, status: 308, location: canonical, hasEarlierHop: false };
    verifyRedirectHop(alias, hop, testOrigin);
    assert.throws(() => verifyRedirectHop(alias, { ...hop, status: 307 }, testOrigin));
    assert.throws(() =>
      verifyRedirectHop(alias, { ...hop, location: "/services/website-development" }, testOrigin),
    );
    assert.throws(() => verifyRedirectHop(alias, { ...hop, hasEarlierHop: true }, testOrigin));
    assert.throws(() => verifyRedirectHop(canonical, hop, testOrigin));
  }
  assert.throws(() => verifiedRoute("/about", testOrigin + "/resume", testOrigin));
  assert.throws(() => verifiedRoute("/about", "https://example.com/about", testOrigin));
  assert.equal(verifiedRoute("/about", testOrigin + "/about", testOrigin), "/about");
  console.log("PASS: original audit self-tests and strict canonical redirect self-tests");
}

if (process.argv[2] === "--self-test") selfTest();
else
  main()
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(() => {
      // If a timed-out browser transport still holds the event loop open, terminate
      // only this validator after the final report has been persisted.
      setTimeout(() => process.exit(process.exitCode || 0), 5000).unref();
    });
