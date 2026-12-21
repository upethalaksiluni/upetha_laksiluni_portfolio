const assert = require("node:assert/strict");

// Only the two exact serializations of the approved homepage are equivalent.
// Do not canonicalize arbitrary URLs or remove slashes from any subpage.
function normalizeHomepageUrl(value, origin) {
  return origin && value === origin ? origin + "/" : value;
}

if (process.argv[2] === "--root-url-self-test") {
  const origin = "https://upetha-laksiluni-portfolio.vercel.app";
  const normalize = (value) => normalizeHomepageUrl(value, origin);
  assert.equal(normalize(origin), origin + "/");
  assert.equal(normalize(origin + "/"), origin + "/");
  for (const value of [
    origin + "/about",
    origin + "/about/",
    origin + "//",
    origin + "?preview=1",
    origin + "#top",
    origin + "/?preview=1",
    origin + "/#top",
    "https://wrong.example",
    "http://upetha-laksiluni-portfolio.vercel.app",
    "//upetha-laksiluni-portfolio.vercel.app",
    "",
    null,
  ]) {
    assert.equal(normalize(value), value);
    assert.notEqual(normalize(value), origin + "/");
  }
  assert.notEqual(normalize(origin + "/about/"), origin + "/about");
  assert.equal(normalizeHomepageUrl(origin, ""), origin);
  assert.equal(new Set([origin, origin + "/"].map(normalize)).size, 1);
  console.log(
    "PASS: exact root URL equivalence, strict negative cases and normalized sitemap duplicate detection",
  );
  process.exit(0);
}

const fs = require("node:fs");
const crypto = require("node:crypto");
const { JSDOM } = require("jsdom");
const assets = require("./public-asset-baseline.json");
const base = process.env.PORTFOLIO_RELEASE_TEST_BASE || "http://127.0.0.1:3000";
const approvedOrigin = process.env.PORTFOLIO_RELEASE_TEST_ORIGIN || "";
const aliases = {
  "/services/quality-deployment-support": "/services/software-quality-assurance",
  "/services/technical-analysis-planning": "/services/business-analysis",
};
const manifest = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));
const routes = Object.keys(manifest.routes)
  .filter(
    (r) =>
      !/^\/(?:_|404$|500$|api\/)/u.test(r) &&
      !["/robots.txt", "/sitemap.xml"].includes(r) &&
      !Object.hasOwn(aliases, r),
  )
  .sort();
const has = (value, token) => (value || "").split(/[,\s]+/u).includes(token);
const text = (doc, selector) => doc.querySelector(selector)?.getAttribute("content") || "";
const indexed = new Set();
const images = new Set();
const titles = new Set();
const descriptions = new Set();
let checks = 0;

async function get(route) {
  assert.ok(route.startsWith("/") && !route.startsWith("//"));
  return fetch(base + route, {
    redirect: "manual",
    signal: AbortSignal.timeout(30000),
    headers: { "user-agent": "Googlebot" },
  });
}
function headers(res) {
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "DENY");
  assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.match(res.headers.get("permissions-policy") || "", /camera=\(\)/u);
  const csp = res.headers.get("content-security-policy") || "";
  for (const directive of [
    "default-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
  ])
    assert.ok(csp.includes(directive), "Missing CSP directive: " + directive);
  assert.ok(!csp.includes("'unsafe-eval'"), "Unexpected unsafe-eval in production CSP");
  if (approvedOrigin && base.startsWith("https://"))
    assert.match(res.headers.get("strict-transport-security") || "", /max-age=\d+/u);
}
async function main() {
  assert.equal(new URL(base).origin, base);
  assert.ok(
    base === "http://127.0.0.1:3000" || (base.startsWith("https://") && base === approvedOrigin),
    "Only local or approved live canonical deployment is supported",
  );
  if (approvedOrigin) assert.equal(new URL(approvedOrigin).origin, approvedOrigin);
  assert.equal(routes.length, 50, "Unexpected canonical content inventory");
  for (const route of routes) {
    const res = await get(route);
    assert.equal(res.status, 200, route);
    headers(res);
    const dom = new JSDOM(await res.text());
    try {
      const doc = dom.window.document;
      const title = doc.title.trim();
      const description = text(doc, 'meta[name="description"]').trim();
      assert.ok(title && !titles.has(title), route + " missing/duplicate title");
      assert.ok(
        description && !descriptions.has(description),
        route + " missing/duplicate description",
      );
      titles.add(title);
      descriptions.add(description);
      const metaRobots = text(doc, 'meta[name="robots"]');
      const headerRobots = res.headers.get("x-robots-tag");
      const canonical = doc.querySelectorAll('link[rel="canonical"]');
      assert.ok(
        text(doc, 'meta[property="og:title"]') && text(doc, 'meta[name="twitter:title"]'),
        route + " missing social metadata",
      );
      if (approvedOrigin) {
        assert.equal(canonical.length, 1, route);
        const url = new URL(route, approvedOrigin).href;
        assert.equal(
          normalizeHomepageUrl(canonical[0].getAttribute("href"), approvedOrigin),
          url,
          route + " canonical URL mismatch",
        );
        assert.equal(
          normalizeHomepageUrl(text(doc, 'meta[property="og:url"]'), approvedOrigin),
          url,
          route + " Open Graph URL mismatch",
        );
        const image = new URL(text(doc, 'meta[property="og:image"]'));
        assert.equal(image.origin, approvedOrigin);
        images.add(image.pathname);
        if (has(metaRobots, "index") && !has(metaRobots, "noindex")) {
          assert.ok(!has(headerRobots, "noindex"), route + " conflicting noindex header");
          indexed.add(url);
        } else assert.ok(has(metaRobots, "noindex"), route + " missing robots policy");
        for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
          const value = JSON.parse(script.textContent);
          assert.equal(value["@context"], "https://schema.org");
        }
      } else {
        assert.ok(
          has(metaRobots, "noindex") && has(headerRobots, "noindex"),
          route + " release lock missing",
        );
        assert.equal(canonical.length, 0, route + " unexpected canonical");
      }
      if (route === "/privacy" || route.endsWith("/paper"))
        assert.ok(has(metaRobots, "noindex"), route + " must stay noindex");
    } finally {
      dom.window.close();
    }
    checks++;
    console.log("PASS HTTP and metadata", route);
  }
  for (const [route, destination] of Object.entries(aliases)) {
    const res = await get(route);
    assert.equal(res.status, 308, route);
    assert.equal(new URL(res.headers.get("location"), base).href, base + destination);
    checks++;
  }
  const missing = await get("/__portfolio-release-missing__");
  assert.equal(missing.status, 404);
  const missingDom = new JSDOM(await missing.text());
  assert.ok(
    has(missing.headers.get("x-robots-tag"), "noindex") ||
      has(text(missingDom.window.document, 'meta[name="robots"]'), "noindex"),
  );
  missingDom.window.close();
  const robotsResponse = await get("/robots.txt");
  assert.equal(robotsResponse.status, 200);
  const robots = await robotsResponse.text();
  assert.match(robots, /User-agent: \*/iu);
  const res = await get("/sitemap.xml");
  assert.equal(res.status, 200);
  const xml = new JSDOM(await res.text(), { contentType: "text/xml" });
  const locs = [...xml.window.document.getElementsByTagName("loc")].map((node) =>
    normalizeHomepageUrl(node.textContent, approvedOrigin),
  );
  assert.equal(new Set(locs).size, locs.length);
  assert.deepEqual([...locs].sort(), [...indexed].sort());
  xml.window.close();
  if (approvedOrigin) {
    for (const route of [
      "/",
      "/about",
      "/skills",
      "/projects",
      "/research",
      "/services",
      "/resume",
    ])
      assert.ok(
        indexed.has(new URL(route, approvedOrigin).href),
        "Required indexable directory: " + route,
      );
    assert.ok(indexed.size >= 38, "Unexpectedly small production sitemap");
    assert.ok(robots.includes(approvedOrigin + "/sitemap.xml"));
  } else assert.ok(!/Sitemap:/iu.test(robots));
  for (const image of images) {
    const response = await get(image);
    assert.equal(response.status, 200, image);
    assert.match(response.headers.get("content-type") || "", /^image\//u);
    await response.arrayBuffer();
  }
  for (const asset of assets.filter((a) => a.path.endsWith(".pdf"))) {
    const res = await get(
      "/" + asset.path.slice("public/".length).split("/").map(encodeURIComponent).join("/"),
    );
    assert.equal(res.status, 200, asset.path);
    assert.ok(has(res.headers.get("x-robots-tag"), "noindex"), asset.path);
    assert.match(res.headers.get("content-type") || "", /application\/pdf/u);
    const bytes = Buffer.from(await res.arrayBuffer());
    assert.equal(bytes.length, asset.bytes);
    assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), asset.sha256);
    checks++;
  }
  console.log(
    "RELEASE_HTTP_RESULT",
    JSON.stringify({
      checks,
      canonicalRoutes: routes.length,
      sitemapUrls: indexed.size,
      mode: approvedOrigin ? "approved-origin" : "locked",
      manualReviewRequired: true,
    }),
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
