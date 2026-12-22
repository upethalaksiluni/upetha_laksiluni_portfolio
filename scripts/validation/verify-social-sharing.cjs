/* Batch 43: verify actual HTML and the public PNG, without enabling indexing. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const crypto = require("node:crypto");
const { JSDOM } = require("jsdom");

const origin = "https://upetha-laksiluni-portfolio.vercel.app";
const imagePath = "/images/social/portfolio-social-preview-v1.png";
const imageURL = origin + imagePath;
const imageAlt = "Upetha Laksiluni - Software Engineer | Engineering Intelligence";
const base = process.argv[2] === "--live" ? origin : "http://127.0.0.1:3000";
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const has = (value, token) =>
  (value || "")
    .toLowerCase()
    .split(/[,\s]+/u)
    .includes(token);
const normalizeRoot = (value) => (value === origin ? origin + "/" : value);

function inspect(html, route) {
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
    assert.ok(has(robots, "noindex") && has(robots, "nofollow"), route + ": indexing lock");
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

async function get(route, userAgent = "Googlebot") {
  assert.ok(route.startsWith("/") && !route.startsWith("//"), "Invalid request path");
  const res = await fetch(base + route, {
    redirect: "manual",
    headers: { "user-agent": userAgent, "cache-control": "no-cache" },
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(res.status, 200, route + ": HTTP " + res.status + " (" + userAgent + ")");
  return res;
}

async function main() {
  assert.ok(["--local", "--live"].includes(process.argv[2]), "Use --local or --live");
  const manifest = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));
  const aliases = ["/services/quality-deployment-support", "/services/technical-analysis-planning"];
  const routes = Object.keys(manifest.routes)
    .filter((route) => !/^\/(?:_|404$|500$|api\/)/u.test(route))
    .filter((route) => !["/robots.txt", "/sitemap.xml", ...aliases].includes(route))
    .sort();
  assert.equal(routes.length, 50, "Canonical inventory has changed: review before accepting");
  const expected = fs.readFileSync("public" + imagePath);
  verifyPNG(expected);
  const paths = new Set();
  for (const route of routes) {
    const res = await get(route);
    const header = res.headers.get("x-robots-tag");
    assert.ok(has(header, "noindex") && has(header, "nofollow"), route + ": HTTP indexing lock");
    paths.add(inspect(await res.text(), route));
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
    assert.ok(has(header, "noindex") && has(header, "nofollow"), crawler + ": indexing lock");
    assert.equal(inspect(await response.text(), "/"), imagePath);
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
  const robots = await (await get("/robots.txt")).text();
  assert.doesNotMatch(robots, /^\s*Sitemap:/imu, "Locked robots advertises a sitemap");
  const sitemap = new JSDOM(await (await get("/sitemap.xml")).text(), { contentType: "text/xml" });
  try {
    assert.equal(sitemap.window.document.documentElement.localName, "urlset");
    assert.equal(
      sitemap.window.document.getElementsByTagName("loc").length,
      0,
      "Locked sitemap must remain empty",
    );
  } finally {
    sitemap.window.close();
  }
  console.log(
    "SOCIAL_SHARING_RESULT",
    JSON.stringify({
      base,
      routes: routes.length,
      crawlers: 4,
      images: paths.size,
      imageSha256: sha256(expected),
      indexing: "locked",
      status: "pass",
    }),
  );
}

main().catch((error) => {
  console.error("FAIL social sharing:", error);
  process.exitCode = 1;
});
