import { RESEARCH_CONFIG } from "@/config/research.config";

import type { ResearchRecord, ResearchSEO } from "@/types/research";

import { validateResearchRecord, type ResearchValidationIssue } from "./research-validation";

type RequiredResearchFields = Pick<
  ResearchRecord,
  "id" | "slug" | "title" | "summary" | "description" | "category" | "type" | "status"
>;

type OptionalResearchFields = Partial<Omit<ResearchRecord, keyof RequiredResearchFields | "seo">>;

export type CreateResearchInput = RequiredResearchFields &
  OptionalResearchFields & {
    readonly seo?: Partial<ResearchSEO>;
  };

/* =========================================================
   RESEARCH VALIDATION ERROR
   ========================================================= */

export class ResearchRecordValidationError extends Error {
  readonly issues: readonly ResearchValidationIssue[];

  constructor(issues: readonly ResearchValidationIssue[]) {
    super("Research record validation failed.");

    this.name = "ResearchRecordValidationError";

    this.issues = issues;
  }
}

/* =========================================================
   VALIDATED RESEARCH RECORD FACTORY
   ========================================================= */

/*
 * This factory is intended for trusted local content
 * definitions.
 *
 * Use validateResearchRecord directly when validating
 * unknown plain data.
 *
 * Research status, identity and essential descriptions
 * must be supplied explicitly. Publication approval,
 * evidence review and scientific validation are never
 * inferred from missing information.
 */

export function createResearch(input: CreateResearchInput): ResearchRecord {
  const candidate = {
    secondaryCategories: [],

    publicationStatus: RESEARCH_CONFIG.publication.defaultStatus,

    verification: RESEARCH_CONFIG.publication.defaultVerification,

    validation: RESEARCH_CONFIG.publication.defaultValidation,

    researchQuestions: [],

    objectives: [],

    technologies: [],

    literatureOverview: [],

    findings: [],

    limitations: [],

    ethicalConsiderations: [],

    safetyConsiderations: [],

    futureWork: [],

    gallery: [],

    documents: [],

    references: [],

    evidence: [],

    relatedResearchIds: [],

    relatedProjectIds: [],

    relatedSkillIds: [],

    featured: false,

    displayOrder: 100,

    ...input,

    seo: {
      keywords: [],

      indexable: RESEARCH_CONFIG.publication.defaultIndexable,

      ...input.seo,
    },
  };

  const result = validateResearchRecord(candidate);

  if (!result.success) {
    throw new ResearchRecordValidationError(result.issues);
  }

  return result.record;
}
