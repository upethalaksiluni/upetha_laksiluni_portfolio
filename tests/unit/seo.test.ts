import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_CONFIG } from "@/config/site.config";
import { PROJECTS } from "@/content/projects";
import { getPublicProjects } from "@/lib/projects/project-utils";
import { getPublicResearchCatalogue } from "@/content/research/public.server";
import { LEGACY_SERVICE_ROUTES } from "@/content/services/catalogue";
import { getCanonicalSeoRoutes } from "@/lib/seo/inventory.server";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { staticPageMetadata } from "@/lib/seo/static-pages";
import {
  canonicalUrl,
  createSeoPolicy,
  robotsFor,
  sitemapUrls,
  validateProductionOrigin,
} from "@/lib/seo/policy";
import { profileStructuredData, serializeJsonLd } from "@/lib/seo/structured-data";
import { generateMetadata as projectMetadata } from "@/app/projects/[slug]/page";
import { generateMetadata as researchMetadata } from "@/app/research/[slug]/page";
import { generateMetadata as paperMetadata } from "@/app/research/[slug]/paper/page";
import { generateMetadata as serviceMetadata } from "@/app/services/[slug]/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

const input = {
  mode: "production",
  runtime: "production",
  productionOrigin: "https://portfolio.example.test",
  releaseApproved: true,
};
const approved = createSeoPolicy(input);

describe("Batch 42 SEO policy", () => {
  it("retains the real release lock and suppresses discovery endpoints", () => {
    expect(SITE_CONFIG.application.isPublicRelease).toBe(false);
    expect(sitemap()).toEqual([]);
    expect(robots()).not.toHaveProperty("sitemap");
    expect(staticPageMetadata("/contributions").robots).toEqual({ index: false, follow: false });
  });

  it.each(["development", "preview", "staging", "unknown", undefined])(
    "fails closed outside production: %s",
    (mode) => {
      const policy = createSeoPolicy({ ...input, mode });
      expect(policy.origin).toBeNull();
      expect(robotsFor(policy)).toEqual({ index: false, follow: false });
    },
  );

  it("rejects preview hosting and non-production runtime despite operator mode", () => {
    for (const patch of [{ hostingMode: "preview" }, { runtime: "development" }]) {
      expect(createSeoPolicy({ ...input, ...patch }).mayIndex).toBe(false);
    }
  });

  it.each([
    undefined,
    "",
    "http://example.test",
    "https://localhost",
    "https://127.0.0.1",
    "https://example.test:8443",
    "https://user@example.test",
    "https://example.test/path",
    "https://example.test/?query=x",
    "https://example.test/#fragment",
    " https://example.test",
    "https://example.test\\other",
  ])("rejects unapproved origin syntax: %s", (origin) => {
    expect(validateProductionOrigin(origin)).toBeNull();
    expect(createSeoPolicy({ ...input, productionOrigin: origin }).mayIndex).toBe(false);
  });

  it("constructs a canonical URL only from explicit production configuration", () => {
    expect(canonicalUrl(approved, "/projects/skillbridge-ai")).toBe(
      "https://portfolio.example.test/projects/skillbridge-ai",
    );
    expect(canonicalUrl(approved, "/")).toBe("https://portfolio.example.test/");
    expect(canonicalUrl(createSeoPolicy({ ...input, mode: "preview" }), "/")).toBeUndefined();
    for (const path of ["//evil.test", "/../privacy", "/skills?query=x", "/projects/%2e%2e"]) {
      expect(() => canonicalUrl(approved, path)).toThrow();
    }
  });

  it("applies independent record eligibility and release approval", () => {
    expect(robotsFor(approved)).toEqual({ index: true, follow: true });
    expect(robotsFor(approved, false)).toEqual({ index: false, follow: false });
    const locked = createSeoPolicy({ ...input, releaseApproved: false });
    expect(locked.origin).toBe(input.productionOrigin);
    expect(robotsFor(locked)).toEqual({ index: false, follow: false });
    expect(sitemapUrls(locked, getCanonicalSeoRoutes())).toEqual([]);
  });

  it("generates an approved sitemap only from unique eligible published canonical routes", () => {
    const routes = getCanonicalSeoRoutes();
    const urls = sitemapUrls(approved, routes);
    expect(routes).toHaveLength(50);
    expect(urls).toHaveLength(routes.filter(({ eligible }) => eligible).length);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).not.toContain(input.productionOrigin + "/privacy");
    for (const slug of Object.keys(LEGACY_SERVICE_ROUTES)) {
      expect(urls).not.toContain(input.productionOrigin + "/services/" + slug);
    }
    for (const { slug, seo } of getPublicProjects(PROJECTS)) {
      expect(urls.includes(input.productionOrigin + "/projects/" + slug)).toBe(seo.indexable);
    }
    for (const { slug, seo } of getPublicResearchCatalogue()) {
      expect(urls.includes(input.productionOrigin + "/research/" + slug)).toBe(seo.indexable);
      expect(urls).not.toContain(input.productionOrigin + "/research/" + slug + "/paper");
    }
    expect(() => sitemapUrls(approved, [routes[0]!, routes[0]!])).toThrow("Duplicate");
  });

  it("provides correct social metadata and validates the fallback asset", () => {
    const metadata = buildPageMetadata(
      {
        path: "/about",
        title: "About",
        description: "Professional background",
        image: { src: "//external.test/image.png", alt: "Untrusted", width: 100, height: 100 },
      },
      approved,
    );
    expect(metadata.alternates?.canonical).toBe(input.productionOrigin + "/about");
    expect(metadata.openGraph).toMatchObject({
      url: input.productionOrigin + "/about",
      images: [
        {
          url: input.productionOrigin + "/images/social/portfolio-social-preview-v1.png",
          alt: "Upetha Laksiluni - Software Engineer | Engineering Intelligence",
          width: 1200,
          height: 630,
        },
      ],
    });
    expect(
      existsSync(join(process.cwd(), "public/images/social/portfolio-social-preview-v1.png")),
    ).toBe(true);
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: [
        {
          url: input.productionOrigin + "/images/social/portfolio-social-preview-v1.png",
          alt: "Upetha Laksiluni - Software Engineer | Engineering Intelligence",
        },
      ],
    });
  });

  it("uses unique truthful paper descriptions and keeps every preview blocked", async () => {
    const descriptions = new Set();
    for (const { slug } of getPublicResearchCatalogue()) {
      const meta = await paperMetadata({ params: Promise.resolve({ slug }) });
      expect(meta.robots).toEqual({ index: false, follow: false });
      descriptions.add(meta.description);
    }
    expect(descriptions.size).toBe(getPublicResearchCatalogue().length);
  });

  it("does not expose unpublished metadata or legacy aliases as independent canonicals", async () => {
    for (const getMetadata of [projectMetadata, researchMetadata]) {
      const meta = await getMetadata({
        params: Promise.resolve({ slug: "not-a-published-record" }),
      });
      expect(meta.alternates).toBeUndefined();
      expect(meta.robots).toEqual({ index: false, follow: false });
    }
    for (const slug of Object.keys(LEGACY_SERVICE_ROUTES)) {
      const meta = await serviceMetadata({ params: Promise.resolve({ slug }) });
      expect(meta.alternates).toBeUndefined();
      expect(meta.robots).toEqual({ index: false, follow: false });
    }
  });

  it("emits only approved profile fields and escapes closing script sequences", () => {
    const data = profileStructuredData(approved);
    expect(data).toBeDefined();
    expect(JSON.stringify(data)).toContain("ProfilePage");
    expect(JSON.stringify(data)).not.toContain("email");
    expect(profileStructuredData(createSeoPolicy({ ...input, mode: "preview" }))).toBeUndefined();
    const serialized = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("Batch 43 social sharing", () => {
  const expectedImage = {
    url: input.productionOrigin + "/images/social/portfolio-social-preview-v1.png",
    alt: "Upetha Laksiluni - Software Engineer | Engineering Intelligence",
    width: 1200,
    height: 630,
  };

  it("uses the branded homepage preview while retaining the production indexing lock", () => {
    const locked = createSeoPolicy({ ...input, releaseApproved: false });
    const metadata = staticPageMetadata("/", locked);
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates?.canonical).toBe(input.productionOrigin + "/");
    expect(metadata.openGraph).toMatchObject({
      title: SITE_CONFIG.metadata.defaultTitle,
      description: SITE_CONFIG.identity.description,
      type: "website",
      images: [expectedImage],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: [expectedImage],
    });
    expect(sitemapUrls(locked, getCanonicalSeoRoutes())).toEqual([]);
    expect(staticPageMetadata("/", approved).openGraph).toMatchObject({ images: [expectedImage] });
  });

  it("retains explicit route images and uses the brand fallback on pages without one", () => {
    expect(staticPageMetadata("/about", approved).openGraph).toMatchObject({
      images: [
        { url: input.productionOrigin + "/images/profile/upetha.png", width: 800, height: 1280 },
      ],
    });
    expect(staticPageMetadata("/projects", approved).openGraph).toMatchObject({
      images: [expectedImage],
    });
  });

  it("does not invent an origin or leak absolute metadata outside production", () => {
    for (const policy of [
      createSeoPolicy({ ...input, mode: "preview" }),
      createSeoPolicy({ ...input, hostingMode: "preview" }),
      createSeoPolicy({ ...input, productionOrigin: undefined }),
      createSeoPolicy({ ...input, productionOrigin: "http://example.test" }),
    ]) {
      const metadata = staticPageMetadata("/", policy);
      expect(metadata.robots).toEqual({ index: false, follow: false });
      expect(metadata.alternates).toBeUndefined();
      expect(metadata.openGraph).not.toHaveProperty("images");
      expect(metadata.twitter).toMatchObject({ card: "summary" });
      expect(metadata.twitter).not.toHaveProperty("images");
    }
  });

  it("checks the exact PNG signature and encoded social dimensions", () => {
    const bytes = readFileSync(
      join(process.cwd(), "public/images/social/portfolio-social-preview-v1.png"),
    );
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(bytes.readUInt32BE(8)).toBe(13);
    expect(bytes.subarray(12, 16).toString("ascii")).toBe("IHDR");
    expect(bytes.readUInt32BE(16)).toBe(1200);
    expect(bytes.readUInt32BE(20)).toBe(630);
  });
});

describe("Batch 45 Google Search Console", () => {
  const page = { path: "/", title: "Portfolio", description: "Professional portfolio" };
  const token = "fixture-google-verification_1234567890";
  const locked = createSeoPolicy({ ...input, releaseApproved: false });

  it("emits the expected Google tag without unlocking indexing", () => {
    const metadata = buildPageMetadata(page, locked, token);
    expect(metadata.verification).toEqual({ google: token });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(buildPageMetadata(page, approved, token).verification).toEqual({ google: token });
    expect(buildPageMetadata(page, approved, token).robots).toEqual({ index: true, follow: true });
  });

  it("does not emit the token on a subpage, preview, or invalid origin", () => {
    expect(
      buildPageMetadata({ ...page, path: "/about" }, approved, token).verification,
    ).toBeUndefined();
    for (const policy of [
      createSeoPolicy({ ...input, mode: "preview" }),
      createSeoPolicy({ ...input, hostingMode: "preview" }),
      createSeoPolicy({ ...input, productionOrigin: undefined }),
      createSeoPolicy({ ...input, productionOrigin: "http://example.test" }),
    ]) {
      expect(buildPageMetadata(page, policy, token).verification).toBeUndefined();
    }
  });

  it("rejects absent and malformed verification values", () => {
    for (const value of [
      "",
      "short",
      " " + token,
      token + " ",
      '<meta content="' + token + '">',
      token.repeat(8),
    ]) {
      expect(buildPageMetadata(page, locked, value).verification).toBeUndefined();
    }
  });

  it("retains the reviewed 41 eligible routes and nine intentional exclusions", () => {
    const routes = getCanonicalSeoRoutes();
    expect(routes).toHaveLength(50);
    expect(sitemapUrls(approved, routes)).toHaveLength(41);
    for (const route of routes) {
      const excluded =
        route.path === "/privacy" ||
        route.path.startsWith("/projects/") ||
        route.path.endsWith("/paper");
      expect(route.eligible).toBe(!excluded);
    }
    expect(sitemapUrls(locked, routes)).toEqual([]);
  });
});
