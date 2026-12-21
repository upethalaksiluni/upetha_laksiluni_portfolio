import HeroSection from "@/components/sections/hero/HeroSection";
import AboutSection from "@/components/sections/about/AboutSection";
import HomeHighlights from "@/components/sections/home/HomeHighlights";
import { ContactSection } from "@/components/sections/contact/ContactSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection variant="summary" />
      <HomeHighlights />
      <ContactSection />
    </>
  );
}
