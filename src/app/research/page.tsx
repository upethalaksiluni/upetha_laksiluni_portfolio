import { staticPageMetadata } from "@/lib/seo/static-pages";

import { ResearchDirectory } from "@/components/sections/research/ResearchDirectory";

import { getPublicResearchCatalogue } from "@/content/research/public.server";

export const metadata = staticPageMetadata("/research");

export default function ResearchPage() {
  const research = getPublicResearchCatalogue();

  return <ResearchDirectory research={research} />;
}
