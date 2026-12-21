import type { MetadataRoute } from "next";
import { getCanonicalSeoRoutes } from "@/lib/seo/inventory.server";
import { getSeoPolicy } from "@/lib/seo/metadata";
import { sitemapUrls } from "@/lib/seo/policy";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapUrls(getSeoPolicy(), getCanonicalSeoRoutes()).map((url) => ({ url }));
}
