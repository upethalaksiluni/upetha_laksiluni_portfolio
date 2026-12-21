import { staticPageMetadata } from "@/lib/seo/static-pages";

import ExperienceTimeline from "@/components/sections/experience/ExperienceTimeline";

export const metadata = staticPageMetadata("/experience");

export default function ExperiencePage() {
  return <ExperienceTimeline />;
}
