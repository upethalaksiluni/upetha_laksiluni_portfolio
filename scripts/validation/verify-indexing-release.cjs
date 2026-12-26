/* Batches 44-46: strict locked/approved production indexing and social audit. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const crypto = require("node:crypto");

const origin = "https://upetha-laksiluni-portfolio.vercel.app";
const imagePath = "/images/social/portfolio-social-preview-v1.png";
const imageURL = origin + imagePath;
const imageAlt = "Upetha Laksiluni - Software Engineer | Engineering Intelligence";
const mode = process.argv[2];
const approved = ["--approved-local", "--approved-live"].includes(mode);
const base = ["--locked-live", "--approved-live"].includes(mode) ? origin : "http://127.0.0.1:3000";
const expectedGoogle = process.env.PORTFOLIO_EXPECTED_GOOGLE_VERIFICATION || "";
const reviewedImageHash = "ab3446a98ff91d999e6cc76cfaa3496e1e62a1ebea05708d671ad99821da162e";
const aliases = {
  "/services/quality-deployment-support": "/services/software-quality-assurance",
  "/services/technical-analysis-planning": "/services/business-analysis",
};
const routes = [
  "/",
  "/about",
  "/contributions",
  "/credentials",
  "/education",
  "/experience",
  "/github",
  "/leadership",
  "/privacy",
  "/projects",
  "/projects/ai-chat",
  "/projects/professional-portfolio",
  "/projects/skillbridge-ai",
  "/projects/trello-whatsapp-automation",
  "/projects/worksphere",
  "/research",
  "/research/ar-ai-residential-planning",
  "/research/ar-ai-residential-planning/paper",
  "/research/decoy-stego-cryptography",
  "/research/decoy-stego-cryptography/paper",
  "/research/wearable-ballistic-protection",
  "/research/wearable-ballistic-protection/paper",
  "/resume",
  "/services",
  "/services/ai-integration",
  "/services/al-ict-tuition",
  "/services/backend-development",
  "/services/business-analysis",
  "/services/cloud-deployment",
  "/services/computer-literacy-training",
  "/services/data-analytics-business-intelligence",
  "/services/database-applications",
  "/services/devops-automation",
  "/services/digital-transformation-consulting",
  "/services/frontend-engineering",
  "/services/full-stack-development",
  "/services/gis-spatial-analysis",
  "/services/ict-tuition-grade-6-9",
  "/services/integration-automation",
  "/services/ol-ict-tuition",
  "/services/programming-training",
  "/services/software-architecture-planning",
  "/services/software-maintenance",
  "/services/software-quality-assurance",
  "/services/statistical-predictive-analytics",
  "/services/technical-research",
  "/services/technology-project-management",
  "/services/technology-prototyping",
  "/services/website-development",
  "/skills",
].sort();
const excluded = (route) =>
  route === "/privacy" || route.startsWith("/projects/") || route.endsWith("/paper");
const mayIndex = (route) => approved && !excluded(route);
const containsNoindex = (value) => has(value, "noindex") || has(value, "none");
const containsNofollow = (value) => has(value, "nofollow") || has(value, "none");
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const has = (value, token) =>
  (value || "")
    .toLowerCase()
    .split(/[,\s]+/u)
    .includes(token);
const normalizeRoot = (value) => (value === origin ? origin + "/" : value);

function verifyRobots(meta, header, route, isApproved = approved) {
  if (isApproved && !excluded(route)) {
    assert.ok(has(meta, "index") && has(meta, "follow"), route + ": missing index/follow");
    assert.ok(
      !containsNoindex(meta) && !containsNofollow(meta),
      route + ": contradictory robots meta",
    );
    assert.ok(
      !containsNoindex(header) && !containsNofollow(header),
      route + ": conflicting robots header",
    );
  } else {
    assert.ok(has(meta, "noindex") && has(meta, "nofollow"), route + ": missing exclusion");
    assert.ok(
      !has(meta, "index") && !has(meta, "follow") && !has(meta, "all"),
      route + ": contradictory exclusion",
    );
    if (!isApproved) {
      assert.ok(
        has(header, "noindex") && has(header, "nofollow"),
        route + ": missing release lock header",
      );
    }
  }
}

function selfTest() {
  assert.equal(routes.length, 50);
  assert.equal(new Set(routes).size, 50);
  assert.equal(routes.filter(excluded).length, 9);
  assert.equal(routes.filter((route) => !excluded(route)).length, 41);
  verifyRobots("index, follow", "", "/", true);
  verifyRobots("noindex, nofollow", "noindex, nofollow", "/", false);
  verifyRobots("noindex, nofollow", "", "/privacy", true);
  assert.throws(() => verifyRobots("index, follow", "noindex", "/", true));
  assert.throws(() => verifyRobots("index, follow", "Googlebot: none", "/", true));
  assert.throws(() => verifyRobots("index, follow, noindex", "", "/", true));
  assert.throws(() => verifyRobots("index, follow", "", "/projects/ai-chat", true));
  assert.throws(() => verifyRobots("noindex, nofollow", "", "/", false));
  assert.equal(normalizeRoot(origin), origin + "/");
  assert.notEqual(normalizeRoot(origin + "/about/"), origin + "/about");
  console.log("PASS: explicit route inventory and strict robots-policy rejection self-tests");
}

if (mode === "--self-test") {
  selfTest();
  process.exit(0);
}

const { JSDOM } = require("jsdom");

function inspect(html, route, header) {
  const dom = new JSDOM(html);
  try {
    const head = dom.window.document.head;
    function one(selector) {
      const nodes = head.querySelectorAll(selector);
      assert.equal(nodes.length, 1, route + ": " + selector + " count");
      return nodes[0].getAttribute("content") || "";
    }
    function og(name) {
      return one('meta[property="og:' + name + '"]');
    }
    function twitter(name) {
      return one('meta[name="twitter:' + name + '"]');
    }
    const expectedURL = new URL(route, origin).href;
    const canonicals = head.querySelectorAll('link[rel="canonical"]');
    assert.equal(canonicals.length, 1, route + ": canonical count");
    assert.equal(
      normalizeRoot(canonicals[0].getAttribute("href")),
      expectedURL,
      route + ": canonical",
    );
    assert.equal(normalizeRoot(og("url")), expectedURL, route + ": OG URL");
    assert.equal(og("type"), "website", route + ": OG type");
    assert.ok(og("title").trim() && og("description").trim(), route + ": OG text");
    assert.equal(twitter("title"), og("title"), route + ": title consistency");
    assert.equal(twitter("description"), og("description"), route + ": description consistency");
    const robots = one('meta[name="robots"]');
    verifyRobots(robots, header, route);
    const googlebot = [...head.querySelectorAll('meta[name="googlebot"]')];
    if (mayIndex(route)) {
      for (const node of googlebot) {
        assert.ok(
          !containsNoindex(node.content) && !containsNofollow(node.content),
          route + ": Googlebot-specific exclusion",
        );
      }
    }
    const verification = head.querySelectorAll('meta[name="google-site-verification"]');
    if (route === "/" && expectedGoogle) {
      assert.equal(verification.length, 1, route + ": verification tag count");
      assert.ok(
        verification[0].content === expectedGoogle,
        route + ": verification token mismatch",
      );
    } else if (route !== "/") {
      assert.equal(verification.length, 0, route + ": unexpected verification tag");
    }
    assert.equal(twitter("card"), "summary_large_image", route + ": Twitter card");

    const url = og("image");
    const parsed = new URL(url);
    assert.equal(parsed.origin, origin, route + ": image origin");
    assert.equal(parsed.href, url, route + ": noncanonical image URL");
    assert.match(
      parsed.pathname,
      /^\/images\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp|avif)$/iu,
    );
    assert.ok(
      !parsed.search && !parsed.hash && !parsed.username && !parsed.password,
      route + ": unsafe image URL",
    );
    assert.equal(twitter("image"), url, route + ": Twitter image");
    const width = Number(og("image:width"));
    const height = Number(og("image:height"));
    assert.ok(
      Number.isSafeInteger(width) && width > 0 && Number.isSafeInteger(height) && height > 0,
      route + ": image dimensions",
    );
    assert.ok(og("image:alt").trim(), route + ": missing image alt");
    assert.equal(twitter("image:alt"), og("image:alt"), route + ": image alt consistency");

    if (["/", "/projects", "/credentials", "/privacy"].includes(route)) {
      assert.equal(url, imageURL, route + ": branded social image");
      assert.equal(width, 1200);
      assert.equal(height, 630);
      assert.equal(og("image:alt"), imageAlt);
    }
    if (route === "/") {
      assert.equal(og("title"), "Upetha Laksiluni | Software Engineer");
      assert.equal(
        og("description"),
        "Professional portfolio featuring software engineering, full-stack development, backend systems, research and technology innovation.",
      );
    }
    if (route === "/about") {
      assert.equal(
        parsed.pathname,
        "/images/profile/upetha.png",
        "Explicit page image was replaced",
      );
      assert.equal(width, 800);
      assert.equal(height, 1280);
    }
    return parsed.pathname;
  } finally {
    dom.window.close();
  }
}

function verifyPNG(bytes) {
  assert.ok(bytes.length > 33, "Empty or truncated PNG");
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(bytes.readUInt32BE(8), 13, "PNG IHDR size");
  assert.equal(bytes.subarray(12, 16).toString("ascii"), "IHDR");
  assert.equal(bytes.readUInt32BE(16), 1200);
  assert.equal(bytes.readUInt32BE(20), 630);
}

async function get(route, userAgent = "Googlebot", status = 200) {
  assert.ok(route.startsWith("/") && !route.startsWith("//"), "Invalid request path");
  const res = await fetch(base + route, {
    redirect: "manual",
    headers: { "user-agent": userAgent, "cache-control": "no-cache" },
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(res.status, status, route + ": HTTP " + res.status + " (" + userAgent + ")");
  return res;
}

function verifySecurity(response, route) {
  assert.equal(response.headers.get("x-content-type-options"), "nosniff", route);
  assert.equal(response.headers.get("x-frame-options"), "DENY", route);
  assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin", route);
  assert.match(response.headers.get("permissions-policy") || "", /camera=\(\)/u);
  const csp = response.headers.get("content-security-policy") || "";
  for (const directive of [
    "default-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
  ]) {
    assert.ok(csp.includes(directive), route + ": missing CSP directive " + directive);
  }
  assert.ok(!csp.includes("'unsafe-eval'"), route + ": unexpected unsafe-eval");
  if (approved && base === origin) {
    assert.match(response.headers.get("strict-transport-security") || "", /max-age=\d+/u);
  }
}

async function main() {
  assert.ok(
    ["--locked-local", "--locked-live", "--approved-local", "--approved-live"].includes(mode),
    "Explicit mode required",
  );
  assert.match(
    expectedGoogle,
    /^[A-Za-z0-9_-]{20,200}$/u,
    "Set PORTFOLIO_EXPECTED_GOOGLE_VERIFICATION to the expected public token",
  );
  selfTest();
  if (base !== origin) {
    const manifest = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));
    const actual = Object.keys(manifest.routes)
      .filter((route) => !/^\/(?:_|404$|500$|api\/)/u.test(route))
      .filter((route) => !["/robots.txt", "/sitemap.xml", ...Object.keys(aliases)].includes(route))
      .sort();
    assert.deepEqual(actual, routes, "Canonical build inventory changed. Review before approving.");
  }
  const expected = fs.readFileSync("public" + imagePath);
  verifyPNG(expected);
  assert.equal(sha256(expected), reviewedImageHash, "Reviewed social asset changed");
  const paths = new Set();
  for (const route of routes) {
    const res = await get(route);
    const header = res.headers.get("x-robots-tag");
    verifySecurity(res, route);
    paths.add(inspect(await res.text(), route, header));
    console.log("PASS social metadata", route);
  }
  // Real crawler-facing HTML, not a client-side React DOM.
  for (const crawler of [
    "facebookexternalhit/1.1",
    "Twitterbot/1.0",
    "LinkedInBot/1.0",
    "WhatsApp/2.24",
  ]) {
    const response = await get("/", crawler);
    const header = response.headers.get("x-robots-tag");
    assert.equal(inspect(await response.text(), "/", header), imagePath);
    console.log("PASS crawler HTML", crawler);
  }
  for (const path of paths) {
    const res = await get(path);
    assert.match(res.headers.get("content-type") || "", /^image\//iu, path);
    const bytes = Buffer.from(await res.arrayBuffer());
    assert.ok(bytes.length > 0, path);
    if (path === imagePath) {
      verifyPNG(bytes);
      assert.match(res.headers.get("content-type") || "", /^image\/png(?:;|$)/iu);
      assert.equal(
        sha256(bytes),
        sha256(expected),
        "Deployed PNG differs from the reviewed local asset",
      );
    }
    console.log("PASS social asset", path);
  }
  for (const [route, target] of Object.entries(aliases)) {
    const response = await get(route, "Googlebot", 308);
    assert.equal(
      new URL(response.headers.get("location"), base).href,
      base + target,
      route + ": alias target",
    );
  }
  const missing = await get("/__portfolio-release-missing__", "Googlebot", 404);
  const missingDom = new JSDOM(await missing.text());
  try {
    assert.ok(
      containsNoindex(missing.headers.get("x-robots-tag")) ||
        [...missingDom.window.document.querySelectorAll('meta[name="robots"]')].some((el) =>
          containsNoindex(el.content),
        ),
      "404 must remain noindex",
    );
    assert.equal(missingDom.window.document.querySelectorAll('link[rel="canonical"]').length, 0);
  } finally {
    missingDom.window.close();
  }
  const robots = await (await get("/robots.txt")).text();
  const lines = robots
    .split(/\r?\n/u)
    .map((line) => line.split("#")[0].trim())
    .filter(Boolean);
  const agents = lines.filter((line) => /^user-agent\s*:/iu.test(line));
  assert.equal(agents.length, 1, "Unexpected robots user-agent groups");
  assert.match(agents[0], /^user-agent\s*:\s*\*$/iu);
  assert.ok(!lines.some((line) => /^disallow\s*:\s*\S/iu.test(line)), "Unexpected crawl block");
  const sitemapLines = lines
    .filter((line) => /^sitemap\s*:/iu.test(line))
    .map((line) => line.replace(/^sitemap\s*:\s*/iu, ""));
  assert.deepEqual(
    sitemapLines,
    approved ? [origin + "/sitemap.xml"] : [],
    "Robots sitemap advertisement",
  );
  const sitemap = new JSDOM(await (await get("/sitemap.xml")).text(), { contentType: "text/xml" });
  const expectedUrls = routes
    .filter(mayIndex)
    .map((route) => new URL(route, origin).href)
    .sort();
  try {
    assert.equal(sitemap.window.document.documentElement.localName, "urlset");
    assert.equal(
      sitemap.window.document.documentElement.namespaceURI,
      "http://www.sitemaps.org/schemas/sitemap/0.9",
    );
    const locs = [...sitemap.window.document.getElementsByTagName("loc")].map((node) =>
      normalizeRoot(node.textContent),
    );
    assert.equal(new Set(locs).size, locs.length, "Duplicate sitemap URLs");
    assert.deepEqual(locs.sort(), expectedUrls, "Sitemap eligibility mismatch");
  } finally {
    sitemap.window.close();
  }

  const assets = require("./public-asset-baseline.json");
  assert.equal(assets.length, 121, "Public asset inventory changed");
  const pdfs = assets.filter((asset) => asset.path.toLowerCase().endsWith(".pdf"));
  assert.equal(pdfs.length, 19, "CV inventory changed");
  for (const asset of pdfs) {
    assert.ok(
      asset.path.startsWith("public/documents/resumes/"),
      "Unexpected PDF outside CV directory",
    );
    const url =
      "/" + asset.path.slice("public/".length).split("/").map(encodeURIComponent).join("/");
    const response = await get(url);
    const header = response.headers.get("x-robots-tag");
    assert.ok(
      has(header, "noindex") && has(header, "nofollow"),
      asset.path + ": PDF indexing exclusion",
    );
    assert.match(response.headers.get("content-type") || "", /^application\/pdf(?:;|$)/iu);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes.length, asset.bytes, asset.path + ": size");
    assert.equal(sha256(bytes), asset.sha256, asset.path + ": integrity");
    console.log("PASS PDF exclusion and integrity", asset.path);
  }
  const result = {
    status: "pass",
    mode,
    base,
    origin,
    canonicalRoutes: routes.length,
    sitemapUrls: expectedUrls.length,
    eligibleRoutes: routes.filter((route) => !excluded(route)),
    excludedRoutes: routes.filter((route) => !mayIndex(route)),
    pdfs: pdfs.length,
    crawlers: 4,
    images: paths.size,
    imageSha256: sha256(expected),
    googleTag: "matches expected token",
    actualSearchConsoleOwnership: "operator review required",
    actualIndexing: "not measured",
    timestamp: new Date().toISOString(),
  };
  console.log("INDEXING_RELEASE_RESULT", JSON.stringify(result));
  if (process.env.PORTFOLIO_INDEXING_REPORT) {
    fs.writeFileSync(
      process.env.PORTFOLIO_INDEXING_REPORT,
      JSON.stringify(result, null, 2) + "\n",
      { flag: "wx" },
    );
  }
}

main().catch((error) => {
  console.error("FAIL indexing release:", error);
  process.exitCode = 1;
});
