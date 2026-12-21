import { staticPageMetadata } from "@/lib/seo/static-pages";

import { EducationOverview } from "@/components/sections/education/EducationOverview";

export const metadata = staticPageMetadata("/education");

export default function EducationPage() {
  return <EducationOverview />;
}
