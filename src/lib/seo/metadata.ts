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

/** Branded 1200 x 630 preview for the homepage and safe social fallback. */
export const PORTFOLIO_SOCIAL_IMAGE: SeoImage = {
  src: "/images/social/portfolio-social-preview-v1.png",
  alt: "Upetha Laksiluni - Software Engineer | Engineering Intelligence",
  width: 1200,
  height: 630,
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

export function buildPageMetadata(
  page: PageSeo,
  policy = getSeoPolicy(),
  googleVerificationToken = process.env.GOOGLE_SEARCH_CONSOLE_VERIFICATION,
): Metadata {
  // Ownership verification is independent of indexing approval.
  // Never expose the production verification token on a preview or subpage.
  const verification =
    page.path === "/" &&
    policy.mode === "production" &&
    policy.origin &&
    googleVerificationToken &&
    /^[A-Za-z0-9_-]{20,200}$/u.test(googleVerificationToken)
      ? { google: googleVerificationToken }
      : undefined;
  const url = canonicalUrl(policy, page.path);
  let image = page.image ?? PORTFOLIO_SOCIAL_IMAGE;
  let socialImage = imageUrl(policy, image);
  if (!socialImage) {
    image = PORTFOLIO_SOCIAL_IMAGE;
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
    ...(verification ? { verification } : {}),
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
