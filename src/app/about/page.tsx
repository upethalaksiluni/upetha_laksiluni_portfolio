import { staticPageMetadata } from "@/lib/seo/static-pages";

import AboutSection from "@/components/sections/about/AboutSection";

export const metadata = staticPageMetadata("/about");

export default function AboutPage() {
  return <AboutSection variant="full" />;
}
