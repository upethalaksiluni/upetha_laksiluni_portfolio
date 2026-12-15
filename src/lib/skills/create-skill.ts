import type {
  ProfessionalSkill,
  SkillCategoryId,
  SkillClassification,
  SkillEvidence,
  SkillExperienceType,
  SkillRoleId,
  SkillStatus,
} from "@/types/skill";

export interface SkillInput {
  readonly id: string;
  readonly name: string;
  readonly category: SkillCategoryId;
  readonly classification: SkillClassification;
  readonly description?: string;
  readonly status?: SkillStatus;
  readonly aliases?: readonly string[];
  readonly subcategories?: readonly string[];
  readonly roles?: readonly SkillRoleId[];
  readonly experienceTypes?: readonly SkillExperienceType[];
  readonly featured?: boolean;
  readonly icon?: string;
  readonly projects?: readonly string[];
  readonly experiences?: readonly string[];
  readonly education?: readonly string[];
  readonly certifications?: readonly string[];
  readonly research?: readonly string[];
  readonly evidence?: readonly SkillEvidence[];
  readonly displayOrder?: number;
  readonly visible?: boolean;
  readonly lastUpdated?: string;
}

const DEFAULT_EXPERIENCE_TYPES: Readonly<
  Record<SkillClassification, readonly SkillExperienceType[]>
> = {
  professional: ["professional"],
  project: ["project"],
  "academic-research": ["academic"],
  developing: ["self-directed"],
};

export function createSkillSlug(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\+/g, "-plus")
    .replace(/#/g, "-sharp")
    .replace(/&/g, "-and-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueValues<T>(values: readonly T[] = []): T[] {
  return [...new Set(values)];
}

export function createSkill(input: SkillInput): ProfessionalSkill {
  const id = createSkillSlug(input.id);
  const name = input.name.trim();

  if (!id || !name) {
    throw new Error("Skill identifier and name are required.");
  }

  const status: SkillStatus =
    input.status ?? (input.classification === "developing" ? "developing" : "acquired");

  return {
    id,
    slug: id,
    name,
    category: input.category,
    classification: input.classification,
    status,
    description: input.description?.trim() ?? "",
    aliases: uniqueValues(input.aliases),
    subcategories: uniqueValues(input.subcategories),
    roles: uniqueValues(input.roles),
    experienceTypes: uniqueValues(
      input.experienceTypes ?? DEFAULT_EXPERIENCE_TYPES[input.classification],
    ),
    featured: status !== "planned" && (input.featured ?? false),
    projects: uniqueValues(input.projects),
    experiences: uniqueValues(input.experiences),
    education: uniqueValues(input.education),
    certifications: uniqueValues(input.certifications),
    research: uniqueValues(input.research),
    evidence: [...(input.evidence ?? [])],
    displayOrder: input.displayOrder ?? 100,
    visible: status !== "planned" && (input.visible ?? true),
    ...(input.icon ? { icon: input.icon } : {}),
    ...(input.lastUpdated ? { lastUpdated: input.lastUpdated } : {}),
  };
}

export function createSkillCatalogue(inputs: readonly SkillInput[]): ProfessionalSkill[] {
  const identifiers = new Set<string>();

  return inputs.map((input, index) => {
    const skill = createSkill({
      ...input,
      displayOrder: input.displayOrder ?? index + 1,
    });

    if (identifiers.has(skill.id)) {
      throw new Error(`Duplicate skill identifier: ${skill.id}`);
    }

    identifiers.add(skill.id);

    return skill;
  });
}
