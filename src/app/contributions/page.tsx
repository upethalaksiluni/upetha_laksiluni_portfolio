import { staticPageMetadata } from "@/lib/seo/static-pages";

import ContributionsGrid from "@/components/sections/contributions/ContributionsGrid";

import { getPublishedContributions } from "@/content/contributions";

export function generateMetadata() {
  return staticPageMetadata("/contributions");
}

export default function ContributionsPage() {
  const contributions = getPublishedContributions();

  return <ContributionsGrid contributions={contributions} />;
}
