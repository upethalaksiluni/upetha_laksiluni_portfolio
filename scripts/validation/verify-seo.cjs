/* Batch 42: inspect real production HTML with scripting disabled; never contact a public origin. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const base = "http://127.0.0.1:3000";
const expectedOrigin = process.env.PORTFOLIO_SEO_TEST_ORIGIN || "";
const aliases = {
  "/services/quality-deployment-support": "/services/software-quality-assurance",
  "/services/technical-analysis-planning": "/services/business-analysis",
};
const root = process.cwd();
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, ".next/prerender-manifest.json"), "utf8"),
);
const buildId = fs.readFileSync(path.join(root, ".next/BUILD_ID"), "utf8").trim();
const routes = Object.keys(manifest.routes)
  .filter((route) => !route.startsWith("/_") && !["/robots.txt", "/sitemap.xml"].includes(route))
  .filter((route) => !Object.hasOwn(aliases, route))
  .sort();
const titles = new Set();
const descriptions = new Set();
const images = new Set();
let checks = 0;

async function get(route) {
  assert.ok(route.startsWith("/") && !route.startsWith("//"), "Only local route paths permitted");
  return fetch(base + route, {
    redirect: "manual",
    headers: { "user-agent": "Googlebot" },
    signal: AbortSignal.timeout(20000),
  });
}

function noindex(value) {
  return /(?:^|[,\s])noindex(?:$|[,\s])/iu.test(value);
}

async function verifyPage(route) {
  const response = await get(route);
  assert.equal(response.status, 200, route + ": status");
  assert.ok(noindex(response.headers.get("x-robots-tag") || ""), route + ": header noindex");
  const dom = new JSDOM(await response.text());
  try {
    const { document } = dom.window;
    const head = document.head;
    const text = (selector) => {
      const element = head.querySelector(selector);
      return element?.getAttribute("content") ?? element?.textContent ?? "";
    };
    const title = document.title.trim();
    const description = text('meta[name="description"]').trim();
    assert.ok(title && !titles.has(title), route + ": absent or duplicate title " + title);
    assert.ok(
      description && !descriptions.has(description),
      route + ": absent or duplicate description",
    );
    titles.add(title);
    descriptions.add(description);
    assert.ok(noindex(text('meta[name="robots"]')), route + ": meta noindex");
    assert.ok(/nofollow/u.test(text('meta[name="robots"]')), route + ": meta nofollow");
    assert.ok(text('meta[property="og:title"]'), route + ": missing OG title");
    assert.ok(text('meta[property="og:description"]'), route + ": missing OG description");
    assert.ok(text('meta[name="twitter:title"]'), route + ": missing Twitter title");
    assert.ok(text('meta[name="twitter:description"]'), route + ": missing Twitter description");

    const canonicals = [...head.querySelectorAll('link[rel="canonical"]')];
    const structured = [...document.querySelectorAll('script[type="application/ld+json"]')];
    if (expectedOrigin) {
      assert.equal(canonicals.length, 1, route + ": canonical count");
      const canonical = new URL(route, expectedOrigin).href;
      assert.equal(canonicals[0].getAttribute("href"), canonical, route + ": canonical identity");
      assert.equal(text('meta[property="og:url"]'), canonical, route + ": OG URL");
      const image = text('meta[property="og:image"]');
      assert.ok(image, route + ": missing OG image");
      const parsed = new URL(image);
      assert.equal(parsed.origin, expectedOrigin, route + ": social image origin");
      assert.ok(parsed.pathname.startsWith("/images/"), route + ": nonpublic social image path");
      images.add(parsed.pathname);
      assert.ok(text('meta[name="twitter:image"]'), route + ": missing Twitter image");
      if (route === "/" || /^\/(projects|research|services)\/[^/]+$/u.test(route)) {
        assert.ok(structured.length > 0, route + ": missing JSON-LD");
      }
      for (const script of structured) {
        const data = JSON.parse(script.textContent);
        assert.equal(data["@context"], "https://schema.org", route + ": JSON-LD context");
        assert.ok(!JSON.stringify(data).includes("/documents/"), route + ": document in JSON-LD");
      }
    } else {
      assert.equal(canonicals.length, 0, route + ": unapproved canonical");
      assert.equal(text('meta[property="og:url"]'), "", route + ": unapproved OG URL");
      assert.equal(structured.length, 0, route + ": URL-bearing JSON-LD without production origin");
    }
    checks += 1;
    console.log("PASS metadata", route);
  } finally {
    dom.window.close();
  }
}

async function main() {
  if (expectedOrigin) {
    assert.equal(new URL(expectedOrigin).origin, expectedOrigin);
    assert.ok(expectedOrigin.endsWith(".test"), "Only a reserved local test origin is permitted");
  }
  assert.ok(routes.length > 0, "Empty production route manifest");
  console.log("Build ID:", buildId, "| canonical routes in build:", routes.length);
  for (const route of routes) await verifyPage(route);
  for (const [alias, destination] of Object.entries(aliases)) {
    const response = await get(alias);
    assert.equal(response.status, 308, alias + ": permanent redirect status");
    assert.equal(new URL(response.headers.get("location"), base).href, base + destination);
    assert.ok(routes.includes(destination), alias + ": destination missing");
    checks += 1;
  }

  for (const route of [
    "/__portfolio-seo-not-found__",
    "/projects/__portfolio-seo-not-found__",
    "/research/__portfolio-seo-not-found__",
    "/research/__portfolio-seo-not-found__/paper",
    "/services/__portfolio-seo-not-found__",
  ]) {
    const response = await get(route);
    assert.equal(response.status, 404, route + ": expected real 404");
    const dom = new JSDOM(await response.text());
    try {
      assert.ok(
        noindex(response.headers.get("x-robots-tag") || "") ||
          [...dom.window.document.querySelectorAll('meta[name="robots"]')].some((el) =>
            noindex(el.getAttribute("content") || ""),
          ),
        route + ": 404 without noindex",
      );
      assert.equal(dom.window.document.querySelectorAll('link[rel="canonical"]').length, 0);
    } finally {
      dom.window.close();
    }
    checks += 1;
  }
  const robots = await get("/robots.txt");
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /User-Agent:\s*\*/iu);
  assert.doesNotMatch(robotsText, /^Sitemap:/imu, "Release-locked robots advertises sitemap");
  const sitemap = await get("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const xml = new JSDOM(await sitemap.text(), { contentType: "text/xml" });
  assert.equal(xml.window.document.documentElement.localName, "urlset");
  assert.equal(xml.window.document.getElementsByTagName("loc").length, 0);
  xml.window.close();
  checks += 2;

  for (const image of images) {
    const response = await get(image);
    assert.equal(response.status, 200, image);
    assert.match(response.headers.get("content-type") || "", /^image\//u, image);
    assert.ok((await response.arrayBuffer()).byteLength > 0, image);
    checks += 1;
  }
  const resumes = fs
    .readdirSync(path.join(root, "public/documents/resumes"))
    .filter((file) => file.toLowerCase().endsWith(".pdf"));
  assert.equal(resumes.length, 19, "Approved CV catalogue size");
  for (const file of resumes) {
    const response = await get("/documents/resumes/" + encodeURIComponent(file));
    assert.equal(response.status, 200, file);
    assert.match(response.headers.get("content-type") || "", /application\/pdf/u, file);
    assert.ok(noindex(response.headers.get("x-robots-tag") || ""), file + ": document indexing");
    await response.arrayBuffer();
    checks += 1;
  }
  console.log("PASS SEO checks:", checks, "| release locked | build", buildId);
}

main().catch((error) => {
  console.error("FAIL SEO validation", error);
  process.exitCode = 1;
});
