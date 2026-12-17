import type { Metadata } from "next";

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

  return {
    title: research.seo.title || research.title,

    description: research.seo.description || research.summary,

    keywords: [...research.seo.keywords],

    robots: {
      index: false,
      follow: false,
    },

    openGraph: {
      title: research.title,

      description: research.summary,

      type: "article",
    },

    twitter: {
      card: "summary",

      title: research.title,

      description: research.summary,
    },
  };
}

export default async function ResearchPage({ params }: ResearchPageProps) {
  const { slug } = await params;

  const catalogue = getPublicResearchCatalogue();

  const research = findPublicResearchBySlug(catalogue, slug);

  if (!research) {
    notFound();
  }

  return <ResearchDetail research={research} />;
}
