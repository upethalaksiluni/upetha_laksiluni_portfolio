import "server-only";

import { PROJECTS } from "@/content/projects";

import { PROFESSIONAL_SKILLS } from "@/content/skills";

import { PLANNED_SKILLS } from "@/content/skills-roadmap";

import { getPublicProjects } from "@/lib/projects/project-utils";

import { getPublicSkills } from "@/lib/skills/skill-utils";

import {
  getPublicResearch,
  type PublicResearchRecord,
  type ResearchPublicationContext,
} from "@/lib/research/research-publication";

import { RESEARCH_RECORDS } from "./index";

import { applyResearchPublicationReview } from "./publication-review.server";

/* =========================================================
   PUBLIC RESEARCH RELATIONSHIP CONTEXT
   ========================================================= */

function createPublicationContext(): ResearchPublicationContext {
  const publicProjects = getPublicProjects(PROJECTS);

  const publicSkills = getPublicSkills(PROFESSIONAL_SKILLS).filter(
    (skill) => skill.status !== "planned",
  );

  return {
    projectIds: PROJECTS.map((project) => project.id),

    skillIds: [
      ...PROFESSIONAL_SKILLS.map((skill) => skill.id),

      ...PLANNED_SKILLS.map((skill) => skill.id),
    ],

    publicProjectIds: publicProjects.map((project) => project.id),

    publicSkillIds: publicSkills.map((skill) => skill.id),
  };
}

/* =========================================================
   PUBLIC RESEARCH DATA PROVIDER
   ========================================================= */

/*
 * Server-only entry point for research route and section
 * composition.
 *
 * The Next.js server-only marker prevents accidental
 * runtime imports of this module into Client Components.
 *
 * Interactive components must receive projected public
 * records as serialisable props.
 *
 * Publication filtering remains responsible for determining
 * which records and supporting information may be exposed.
 *
 * This boundary does not secure files stored in public
 * directories or make confidential research suitable for
 * inclusion in the repository.
 */

export function getPublicResearchCatalogue(): readonly PublicResearchRecord[] {
  return getPublicResearch(
    applyResearchPublicationReview(RESEARCH_RECORDS),
    createPublicationContext(),
  );
}
