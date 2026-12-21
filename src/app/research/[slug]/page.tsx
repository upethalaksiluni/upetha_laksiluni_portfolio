import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { detailStructuredData } from "@/lib/seo/structured-data";
import JsonLd from "@/components/seo/JsonLd";

import { notFound } from "next/navigation";

import { ResearchDetail } from "@/components/sections/research/ResearchDetail";

import { getPublicResearchCatalogue } from "@/content/research/public.server";

import { findPublicResearchBySlug } from "@/lib/research/research-publication";

interface ResearchPageProps {
  readonly params: Promise<{
    readonly slug: string;
  }>;
}

export const dynamicParams = false;

const unavailableResearchMetadata: Metadata = {
  title: "Research not found",

  description: "The requested research study is unavailable or has not been published.",

  robots: {
    index: false,
    follow: false,
  },
};

export function generateStaticParams() {
  return getPublicResearchCatalogue().map((research) => ({
    slug: research.slug,
  }));
}

export async function generateMetadata({ params }: ResearchPageProps): Promise<Metadata> {
  const { slug } = await params;

  const catalogue = getPublicResearchCatalogue();

  const research = findPublicResearchBySlug(catalogue, slug);

  if (!research) {
    return unavailableResearchMetadata;
  }

  return buildPageMetadata({
    path: "/research/" + research.slug,
    title: research.seo.title || research.title,
    description: research.seo.description || research.summary,
    keywords: research.seo.keywords,
    eligible: research.seo.indexable,
    image: research.coverImage,
    socialTitle: research.title,
    socialDescription: research.summary,
  });
}

export default async function ResearchPage({ params }: ResearchPageProps) {
  const { slug } = await params;

  const catalogue = getPublicResearchCatalogue();

  const research = findPublicResearchBySlug(catalogue, slug);

  if (!research) {
    notFound();
  }

  return (
    <>
      <JsonLd
        data={detailStructuredData(
          "CreativeWork",
          "/research/" + research.slug,
          research.title,
          research.summary,
          [
            { path: "/", name: "Home" },
            { path: "/research", name: "Research" },
            { path: "/research/" + research.slug, name: research.shortTitle || research.title },
          ],
        )}
      />
      <ResearchDetail research={research} />
    </>
  );
}
