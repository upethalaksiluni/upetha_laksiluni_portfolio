import { staticPageMetadata } from "@/lib/seo/static-pages";
import JsonLd from "@/components/seo/JsonLd";
import { getSeoPolicy } from "@/lib/seo/metadata";
import { profileStructuredData } from "@/lib/seo/structured-data";
import HeroSection from "@/components/sections/hero/HeroSection";
import AboutSection from "@/components/sections/about/AboutSection";
import HomeHighlights from "@/components/sections/home/HomeHighlights";
import { ContactSection } from "@/components/sections/contact/ContactSection";

export const metadata = staticPageMetadata("/");

export default function HomePage() {
  return (
    <>
      <JsonLd data={profileStructuredData(getSeoPolicy())} />
      <HeroSection />
      <AboutSection variant="summary" />
      <HomeHighlights />
      <ContactSection />
    </>
  );
}
