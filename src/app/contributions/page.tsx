import type { Metadata } from "next";

import ContributionsGrid from "@/components/sections/contributions/ContributionsGrid";

import { getPublishedContributions } from "@/content/contributions";

export function generateMetadata(): Metadata {
  const hasPublishedContributions = getPublishedContributions().length > 0;

  return {
    title: "Professional Contributions",

    description:
      "Explore Upetha Laksiluni's professional engineering contributions, software development approach and confidentiality-aware technology portfolio.",

    robots: {
      index: hasPublishedContributions,
      follow: hasPublishedContributions,
    },
  };
}

export default function ContributionsPage() {
  const contributions = getPublishedContributions();

  return <ContributionsGrid contributions={contributions} />;
}
