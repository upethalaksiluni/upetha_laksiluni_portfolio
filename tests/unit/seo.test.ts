import { existsSync } from "node:fs";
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
      images: [{ url: input.productionOrigin + "/images/logo/upethalaksiluni.png" }],
    });
    expect(existsSync(join(process.cwd(), "public/images/logo/upethalaksiluni.png"))).toBe(true);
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
