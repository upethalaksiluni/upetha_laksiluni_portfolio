import "server-only";

import { PROJECTS } from "@/content/projects";
import { PROFESSIONAL_SKILLS } from "@/content/skills";
import { PLANNED_SKILLS } from "@/content/skills-roadmap";

import { createResearchCatalogue } from "@/lib/research/research-collection";

import type { ResearchRecord } from "@/types/research";

import { WEARABLE_PROTECTION_RESEARCH } from "./wearable-protection";
import { DECOY_STEGO_RESEARCH } from "./decoy-stego-communication";
import { AR_RESIDENTIAL_PLANNING_RESEARCH } from "./ar-residential-planning";

/* =========================================================
   INTERNAL RESEARCH CONTENT REGISTRATION
   ========================================================= */

const RESEARCH_CONTENT = [
  WEARABLE_PROTECTION_RESEARCH,
  DECOY_STEGO_RESEARCH,
  AR_RESIDENTIAL_PLANNING_RESEARCH,
] as const satisfies readonly ResearchRecord[];

/* =========================================================
   RELATIONSHIP REGISTRIES
   ========================================================= */

/*
 * Validate against registered project and skill identifiers,
 * including records that are not currently public.
 *
 * Relationship existence is different from publication
 * eligibility.
 *
 * Planned skills remain separate from acquired skills and
 * must never be exposed as professional capabilities merely
 * because an internal relationship exists.
 */

const PROJECT_IDS = PROJECTS.map((project) => project.id);

const SKILL_IDS = [
  ...PROFESSIONAL_SKILLS.map((skill) => skill.id),
  ...PLANNED_SKILLS.map((skill) => skill.id),
];

/* =========================================================
   VALIDATED INTERNAL RESEARCH CATALOGUE
   ========================================================= */

/*
 * IMPORTANT:
 *
 * This is an internal content catalogue.
 * It is not a public-data projection.
 *
 * Do not import the complete collection directly into
 * client components or public page props.
 *
 * Public access must be provided through validated
 * publication-filtering functions implemented separately.
 *
 * Confidential documents and private research material
 * must not be stored in this collection or public folders.
 *
 * Catalogue registration validates record structure,
 * identifier uniqueness and relationship integrity.
 *
 * Invalid records fail registration instead of being
 * silently ignored.
 */

export const RESEARCH_RECORDS: readonly ResearchRecord[] = createResearchCatalogue(
  RESEARCH_CONTENT,
  {
    projectIds: PROJECT_IDS,
    skillIds: SKILL_IDS,
  },
);
