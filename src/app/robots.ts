import type { MetadataRoute } from "next";
import { getSeoPolicy } from "@/lib/seo/metadata";

export default function robots(): MetadataRoute.Robots {
  const policy = getSeoPolicy();
  // Crawlers must be allowed to see noindex on publicly reachable pages.
  // Private or unreleased deployments require access control, not robots.txt.
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(policy.mayIndex ? { sitemap: policy.origin + "/sitemap.xml" } : {}),
  };
}
