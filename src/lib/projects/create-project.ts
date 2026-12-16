import type { ProfessionalProject, ProjectSEO } from "@/types/project";

export type CreateProjectInput = Pick<
  ProfessionalProject,
  "id" | "title" | "summary" | "description" | "category" | "status" | "type" | "personalRole"
> &
  Partial<
    Omit<
      ProfessionalProject,
      | "id"
      | "title"
      | "summary"
      | "description"
      | "category"
      | "status"
      | "type"
      | "personalRole"
      | "seo"
    >
  > & {
    readonly seo?: Partial<ProjectSEO>;
  };

const PROJECT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

export function createProjectSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

function requireNonEmpty(value: string, field: string): string {
  const normalized = value.trim();

  if (!normalized) {
    throw new Error(`Project field "${field}" must not be empty.`);
  }

  return normalized;
}

function uniqueValues<T>(values: readonly T[]): readonly T[] {
  return [...new Set(values)];
}

export function createProject(input: CreateProjectInput): ProfessionalProject {
  const id = requireNonEmpty(input.id, "id");

  const title = requireNonEmpty(input.title, "title");

  const slug = input.slug ? requireNonEmpty(input.slug, "slug") : createProjectSlug(title);

  if (!PROJECT_SLUG_PATTERN.test(id)) {
    throw new Error(`Invalid project ID: ${id}`);
  }

  if (!PROJECT_SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid project slug: ${slug}`);
  }

  const summary = requireNonEmpty(input.summary, "summary");

  const description = requireNonEmpty(input.description, "description");

  const personalRole = requireNonEmpty(input.personalRole, "personalRole");

  const displayOrder = input.displayOrder ?? 100;

  if (!Number.isSafeInteger(displayOrder) || displayOrder < 0) {
    throw new Error(`Invalid project display order: ${displayOrder}`);
  }

  const published = input.published ?? false;

  const verification = input.verification ?? "pending-review";

  if (published && verification === "pending-review") {
    throw new Error(`Project "${id}" cannot be published while pending review.`);
  }

  return {
    id,
    slug,

    title,
    subtitle: input.subtitle?.trim(),
    summary,
    description,

    category: input.category,

    secondaryCategories: uniqueValues(
      (input.secondaryCategories ?? []).filter((category) => category !== input.category),
    ),

    status: input.status,
    type: input.type,
    period: input.period,

    personalRole,

    problemStatement: input.problemStatement,
    solution: input.solution,

    technologies: [...(input.technologies ?? [])],
    features: [...(input.features ?? [])],

    architecture: input.architecture,

    engineeringDecisions: [...(input.engineeringDecisions ?? [])],

    personalContributions: [...(input.personalContributions ?? [])],

    implementationDetails: [...(input.implementationDetails ?? [])],

    technicalChallenges: [...(input.technicalChallenges ?? [])],

    securityConsiderations: [...(input.securityConsiderations ?? [])],

    testing: [...(input.testing ?? [])],

    limitations: [...(input.limitations ?? [])],

    futureImprovements: [...(input.futureImprovements ?? [])],

    learningOutcomes: [...(input.learningOutcomes ?? [])],

    coverImage: input.coverImage,

    gallery: [...(input.gallery ?? [])],

    repositories: [...(input.repositories ?? [])],

    resources: [...(input.resources ?? [])],

    relatedProjectIds: uniqueValues(
      (input.relatedProjectIds ?? []).filter((projectId) => projectId !== id),
    ),

    relatedSkillIds: uniqueValues(input.relatedSkillIds ?? []),

    relatedExperienceIds: uniqueValues(input.relatedExperienceIds ?? []),

    relatedResearchIds: uniqueValues(input.relatedResearchIds ?? []),

    evidence: [...(input.evidence ?? [])],

    verification,

    featured: input.featured ?? false,

    displayOrder,

    published,

    lastUpdated: input.lastUpdated,

    seo: {
      title: input.seo?.title ?? title,

      description: input.seo?.description ?? summary,

      keywords: uniqueValues(input.seo?.keywords ?? []),

      socialImage: input.seo?.socialImage,

      indexable: published && (input.seo?.indexable ?? false),
    },
  };
}
