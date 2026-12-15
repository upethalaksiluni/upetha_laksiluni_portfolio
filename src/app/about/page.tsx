import type { Metadata } from "next";

import AboutSection from "@/components/sections/about/AboutSection";

export const metadata: Metadata = {
  title: "About",

  description:
    "Learn about Upetha Laksiluni's professional background, software engineering capabilities, academic development, research interests and engineering approach.",
};

export default function AboutPage() {
  return <AboutSection variant="full" />;
}
