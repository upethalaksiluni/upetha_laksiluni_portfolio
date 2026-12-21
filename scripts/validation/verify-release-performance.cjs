// Lab observations only. These are not field Core Web Vitals or a Lighthouse score.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");
const output = process.env.PORTFOLIO_PERFORMANCE_OUTPUT;
assert.ok(output, "Set PORTFOLIO_PERFORMANCE_OUTPUT");
fs.mkdirSync(output, { recursive: true });
const allRoutes = [
  "/",
  "/about",
  "/experience",
  "/skills",
  "/projects",
  "/contributions",
  "/research",
  "/education",
  "/credentials",
  "/leadership",
  "/github",
  "/services",
  "/resume",
  "/privacy",
];
const args = process.argv.slice(2);
assert.ok(
  args.every((arg) => arg === "--focus-images"),
  "Unknown performance audit option",
);
const focused = args.includes("--focus-images");
const routes = focused ? ["/credentials", "/leadership", "/github", "/services"] : allRoutes;
const observations = [];
const failures = [];
const review = [];
async function run() {
  const browser = await chromium.launch();
  try {
    for (const mode of ["desktop", "mobile-throttled"]) {
      for (const route of routes) {
        const mobile = mode === "mobile-throttled";
        const context = await browser.newContext({
          viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
          deviceScaleFactor: 1,
          isMobile: mobile,
          hasTouch: mobile,
          reducedMotion: "reduce",
        });
        try {
          await context.addInitScript(() => {
            const entries = {
              lcp: null,
              lcpSource: null,
              lcpElement: null,
              cls: 0,
              longTasks: 0,
              longestTask: 0,
            };
            window.__releaseMetrics = entries;
            let sessionStart = 0;
            let lastShift = 0;
            let sessionValue = 0;
            for (const type of ["largest-contentful-paint", "layout-shift", "longtask"]) {
              if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
              new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                  if (type === "largest-contentful-paint") {
                    entries.lcp = entry.startTime;
                    entries.lcpSource = entry.url || null;
                    entries.lcpElement = entry.element?.tagName || null;
                  }
                  if (type === "layout-shift" && !entry.hadRecentInput) {
                    if (
                      !sessionStart ||
                      entry.startTime - lastShift >= 1000 ||
                      entry.startTime - sessionStart >= 5000
                    ) {
                      sessionStart = entry.startTime;
                      sessionValue = 0;
                    }
                    sessionValue += entry.value;
                    lastShift = entry.startTime;
                    entries.cls = Math.max(entries.cls, sessionValue);
                  }
                  if (type === "longtask") {
                    entries.longTasks++;
                    entries.longestTask = Math.max(entries.longestTask, entry.duration);
                  }
                }
              }).observe({ type, buffered: true });
            }
          });
          const page = await context.newPage();
          const pageErrors = [];
          const resourceErrors = [];
          page.on("pageerror", (error) => pageErrors.push(String(error)));
          page.on("console", (message) => {
            if (
              message.type() === "error" &&
              /content security policy|refused to (?:load|execute|connect|apply)/iu.test(
                message.text(),
              )
            )
              pageErrors.push(message.text());
          });
          page.on("response", (response) => {
            if (response.status() >= 400)
              resourceErrors.push({ url: response.url(), status: response.status() });
          });
          if (mobile) {
            const cdp = await context.newCDPSession(page);
            await cdp.send("Network.enable");
            await cdp.send("Network.emulateNetworkConditions", {
              offline: false,
              latency: 100,
              downloadThroughput: 200000,
              uploadThroughput: 93750,
              connectionType: "cellular3g",
            });
            await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
          }
          const response = await page.goto("http://127.0.0.1:3000" + route, {
            waitUntil: "load",
            timeout: 120000,
          });
          assert.equal(response?.status(), 200, route);
          await page.locator("main").waitFor({ state: "visible", timeout: 30000 });
          await page.waitForTimeout(1500);
          const result = await page.evaluate(() => {
            const nav = performance.getEntriesByType("navigation")[0];
            const resources = performance.getEntriesByType("resource");
            const largestImages = resources
              .filter((r) => r.initiatorType === "img")
              .sort((a, b) => b.transferSize - a.transferSize)
              .slice(0, 8)
              .map((r) => ({ url: r.name, transferBytes: r.transferSize, duration: r.duration }));
            return {
              ...window.__releaseMetrics,
              ttfb: nav.responseStart,
              domContentLoaded: nav.domContentLoadedEventEnd,
              load: nav.loadEventEnd,
              transferBytes:
                nav.transferSize + resources.reduce((sum, r) => sum + r.transferSize, 0),
              javascriptBytes: resources
                .filter((r) => /\.js(?:\?|$)/u.test(r.name))
                .reduce((sum, r) => sum + r.transferSize, 0),
              requests: resources.length,
              largestImages,
              horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 2,
            };
          });
          const record = { mode, route, ...result, pageErrors, resourceErrors };
          observations.push(record);
          if (
            pageErrors.length ||
            resourceErrors.length ||
            result.horizontalOverflow ||
            result.lcp === null ||
            result.cls > 0.1
          )
            failures.push({
              mode,
              route,
              reason: "Page errors, resource errors, overflow, missing LCP or CLS over 0.1",
              record,
            });
          if (result.lcp > 2500)
            review.push({ mode, route, target: "LCP <= 2500 ms", observed: result.lcp });
          if (result.javascriptBytes > 300 * 1024)
            review.push({
              mode,
              route,
              target: "Initial JS transfer <= 300 KiB (provisional)",
              observed: result.javascriptBytes,
            });
          if (result.transferBytes > 1536 * 1024)
            review.push({
              mode,
              route,
              target: "Initial total transfer <= 1.5 MiB (provisional)",
              observed: result.transferBytes,
            });
          console.log("PERF", mode, route, JSON.stringify(result));
        } catch (error) {
          failures.push({ mode, route, error: String(error) });
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  const js = fs
    .readdirSync(".next/static/chunks", { recursive: true })
    .filter((name) => typeof name === "string" && name.endsWith(".js"))
    .map((name) => ({ name, bytes: fs.statSync(path.join(".next/static/chunks", name)).size }))
    .sort((a, b) => b.bytes - a.bytes);
  const report = {
    scope: focused ? "focused-images" : "full",
    observations,
    failures,
    review,
    javascript: {
      files: js.length,
      totalBytes: js.reduce((sum, r) => sum + r.bytes, 0),
      largest: js.slice(0, 20),
    },
    limitations: [
      "Cold local lab, reduced motion; mobile has CDP throttling.",
      "No real-user INP or field percentile; no Lighthouse score.",
      "Review LCP warnings and test normal interactive motion separately in full regression.",
    ],
  };
  fs.writeFileSync(path.join(output, "performance-report.json"), JSON.stringify(report, null, 2));
  console.log(
    "PERFORMANCE_RESULT",
    JSON.stringify({
      observations: observations.length,
      failures: failures.length,
      review: review.length,
      output,
    }),
  );
  if (failures.length || observations.length !== routes.length * 2) process.exitCode = 1;
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
