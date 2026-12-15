import type { Metadata } from "next";

import ExperienceTimeline from "@/components/sections/experience/ExperienceTimeline";

export const metadata: Metadata = {
  title: "Professional Experience",
  description:
    "Explore Upetha Laksiluni's professional software engineering experience, career progression, full-stack development and technical capabilities.",
};

export default function ExperiencePage() {
  return <ExperienceTimeline />;
}
