import { staticPageMetadata } from "@/lib/seo/static-pages";

import { SkillsDashboard } from "@/components/sections/skills/SkillsDashboard";
import { PROFESSIONAL_SKILLS } from "@/content/skills";
import { getPublicSkills } from "@/lib/skills/skill-utils";

export const metadata = staticPageMetadata("/skills");

export default function SkillsPage() {
  const skills = getPublicSkills(PROFESSIONAL_SKILLS);

  return <SkillsDashboard skills={skills} />;
}
