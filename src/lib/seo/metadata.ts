import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site.config";
import { canonicalUrl, createSeoPolicy, robotsFor, type SeoPolicy } from "./policy";

export interface SeoImage {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export interface PageSeo {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly eligible?: boolean;
  readonly image?: SeoImage;
  readonly socialTitle?: string;
  readonly socialDescription?: string;
  readonly keywords?: readonly string[];
  readonly absoluteTitle?: boolean;
}

const logo: SeoImage = {
  src: "/images/logo/upethalaksiluni.png",
  alt: "Upetha Laksiluni Engineering Intelligence logo",
  width: 1254,
  height: 1254,
};

export function getSeoPolicy(): SeoPolicy {
  return createSeoPolicy({
    mode: process.env.PORTFOLIO_DEPLOYMENT_ENV,
    runtime: process.env.NODE_ENV,
    hostingMode: process.env.VERCEL_ENV,
    productionOrigin: process.env.PORTFOLIO_PRODUCTION_ORIGIN,
    releaseApproved: SITE_CONFIG.application.isPublicRelease,
  });
}

function imageUrl(policy: SeoPolicy, image: SeoImage): string | undefined {
  if (
    !policy.origin ||
    !/^\/images\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp|avif)$/iu.test(image.src) ||
    !image.alt.trim() ||
    !Number.isSafeInteger(image.width) ||
    !Number.isSafeInteger(image.height) ||
    image.width <= 0 ||
    image.height <= 0
  ) {
    return undefined;
  }
  return new URL(image.src, policy.origin).href;
}

export function buildPageMetadata(page: PageSeo, policy = getSeoPolicy()): Metadata {
  const url = canonicalUrl(policy, page.path);
  let image = page.image ?? logo;
  let socialImage = imageUrl(policy, image);
  if (!socialImage) {
    image = logo;
    socialImage = imageUrl(policy, image);
  }
  const socialTitle = page.socialTitle ?? page.title;
  const socialDescription = page.socialDescription ?? page.description;
  const images = socialImage
    ? [{ url: socialImage, alt: image.alt, width: image.width, height: image.height }]
    : undefined;

  return {
    title: page.absoluteTitle ? { absolute: page.title } : page.title,
    description: page.description,
    ...(page.keywords ? { keywords: [...page.keywords] } : {}),
    robots: robotsFor(policy, page.eligible),
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      type: "website",
      siteName: SITE_CONFIG.application.name,
      title: socialTitle,
      description: socialDescription,
      ...(url ? { url } : {}),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: socialTitle,
      description: socialDescription,
      ...(images ? { images } : {}),
    },
  };
}
