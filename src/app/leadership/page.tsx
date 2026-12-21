import { staticPageMetadata } from "@/lib/seo/static-pages";

import { LeadershipOverview } from "@/components/sections/leadership/LeadershipOverview";

export const metadata = staticPageMetadata("/leadership");

export default function LeadershipPage() {
  return <LeadershipOverview />;
}
