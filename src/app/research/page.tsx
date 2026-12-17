import type { Metadata } from "next";

import { ResearchDirectory } from "@/components/sections/research/ResearchDirectory";

import { getPublicResearchCatalogue } from "@/content/research/public.server";

export const metadata: Metadata = {
  title: "Research & Innovation",

  description:
    "Explore Upetha Laksiluni's academic and independent technology research, conceptual frameworks and multidisciplinary research interests.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function ResearchPage() {
  const research = getPublicResearchCatalogue();

  return <ResearchDirectory research={research} />;
}
