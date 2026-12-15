import type { SkillCategoryId } from "@/types/skill";

export type SkillDomainId =
  "programming" | "development" | "infrastructure" | "quality" | "professional";

interface SkillDomain {
  readonly id: SkillDomainId;
  readonly label: string;
  readonly categories: readonly SkillCategoryId[];
}

export const SKILL_DOMAINS = [
  {
    id: "programming",
    label: "Programming",
    categories: [
      "programming",
      "software-engineering",
      "architecture",
      "databases",
      "integration",
      "development-tools",
    ],
  },
  {
    id: "development",
    label: "Development",
    categories: [
      "frontend",
      "creative-web",
      "backend",
      "full-stack",
      "mobile",
      "artificial-intelligence",
      "generative-ai",
      "ui-ux",
    ],
  },
  {
    id: "infrastructure",
    label: "Tools & DevOps",
    categories: [
      "cloud",
      "devops",
      "observability",
      "automation",
      "it-operations",
      "emerging-technologies",
    ],
  },
  {
    id: "quality",
    label: "Quality & Security",
    categories: ["quality-assurance", "cybersecurity", "cryptography", "research"],
  },
  {
    id: "professional",
    label: "Business & Professional",
    categories: [
      "business-analysis",
      "project-management",
      "data-analytics",
      "digital-marketing",
      "leadership",
      "professional-skills",
      "industry-knowledge",
      "languages",
    ],
  },
] as const satisfies readonly SkillDomain[];

export const SKILL_CATEGORY_PRIORITY = [
  "programming",
  "software-engineering",
  "frontend",
  "creative-web",
  "backend",
  "databases",
  "devops",
  "quality-assurance",
] as const satisfies readonly SkillCategoryId[];

export const SKILLS_CATALOGUE_CONFIG = {
  pageSize: 8,
  searchMaxLength: 120,
  initialChipLimit: 8,
} as const;

export function getSkillDomainCategories(
  domain: SkillDomainId | "all",
): readonly SkillCategoryId[] | undefined {
  if (domain === "all") {
    return undefined;
  }

  return SKILL_DOMAINS.find((item) => item.id === domain)?.categories;
}
