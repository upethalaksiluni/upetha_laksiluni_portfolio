import type { Metadata } from "next";

import { SkillsDashboard } from "@/components/sections/skills/SkillsDashboard";
import { PROFESSIONAL_SKILLS } from "@/content/skills";
import { getPublicSkills } from "@/lib/skills/skill-utils";

export const metadata: Metadata = {
  title: "Skills & Expertise",
  description:
    "Explore Upetha Laksiluni's software engineering, full-stack development, backend systems, cloud, research and professional skills.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SkillsPage() {
  const skills = getPublicSkills(PROFESSIONAL_SKILLS);

  return <SkillsDashboard skills={skills} />;
}
