export type SkillCategoryId =
  | "programming"
  | "software-engineering"
  | "frontend"
  | "creative-web"
  | "backend"
  | "full-stack"
  | "architecture"
  | "databases"
  | "integration"
  | "mobile"
  | "artificial-intelligence"
  | "generative-ai"
  | "cloud"
  | "devops"
  | "observability"
  | "quality-assurance"
  | "cybersecurity"
  | "cryptography"
  | "business-analysis"
  | "project-management"
  | "automation"
  | "data-analytics"
  | "ui-ux"
  | "research"
  | "emerging-technologies"
  | "digital-marketing"
  | "it-operations"
  | "development-tools"
  | "leadership"
  | "professional-skills"
  | "industry-knowledge"
  | "languages";

export type SkillRoleId =
  | "software-engineer"
  | "full-stack-developer"
  | "backend-engineer"
  | "frontend-engineer"
  | "ai-engineer"
  | "cloud-devops-engineer"
  | "quality-assurance-engineer"
  | "business-analyst"
  | "project-manager"
  | "automation-engineer"
  | "cybersecurity-specialist"
  | "data-bi-analyst"
  | "research-developer"
  | "systems-engineer"
  | "mobile-developer"
  | "it-operations-specialist";

export type SkillClassification = "professional" | "project" | "academic-research" | "developing";

export type SkillStatus = "acquired" | "developing" | "planned";

export type SkillExperienceType =
  "professional" | "project" | "academic" | "research" | "self-directed";

export type SkillEvidenceType =
  | "experience"
  | "project"
  | "education"
  | "certification"
  | "research"
  | "repository"
  | "demonstration"
  | "self-reported";

export type SkillEvidenceVerification = "verified" | "self-reported" | "pending-review";

export type SkillAccent = "indigo" | "cyan" | "violet" | "blue" | "teal" | "amber";

export interface SkillCategory {
  readonly id: SkillCategoryId;
  readonly name: string;
  readonly shortName: string;
  readonly description: string;
  readonly icon: string;
  readonly accent: SkillAccent;
  readonly displayOrder: number;
}

export interface SkillRole {
  readonly id: SkillRoleId;
  readonly name: string;
  readonly description: string;
  readonly categories: readonly SkillCategoryId[];
  readonly displayOrder: number;
}

export interface SkillClassificationDefinition {
  readonly id: SkillClassification;
  readonly label: string;
  readonly description: string;
  readonly displayOrder: number;
}

export interface SkillEvidence {
  readonly id: string;
  readonly type: SkillEvidenceType;
  readonly title: string;
  readonly description: string;
  readonly referenceId?: string;
  readonly href?: string;
  readonly verification: SkillEvidenceVerification;
  readonly visible: boolean;
}

export interface ProfessionalSkill {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly category: SkillCategoryId;
  readonly subcategories: readonly string[];
  readonly description: string;
  readonly icon?: string;
  readonly aliases: readonly string[];
  readonly roles: readonly SkillRoleId[];
  readonly classification: SkillClassification;
  readonly status: SkillStatus;
  readonly experienceTypes: readonly SkillExperienceType[];
  readonly featured: boolean;
  readonly projects: readonly string[];
  readonly experiences: readonly string[];
  readonly education: readonly string[];
  readonly certifications: readonly string[];
  readonly research: readonly string[];
  readonly evidence: readonly SkillEvidence[];
  readonly lastUpdated?: string;
  readonly displayOrder: number;
  readonly visible: boolean;
}

export type SkillSortOrder = "featured" | "alphabetical" | "category" | "classification";

export interface SkillFilters {
  readonly query: string;
  readonly category: SkillCategoryId | "all";
  readonly role: SkillRoleId | "all";
  readonly classification: SkillClassification | "all";
  readonly sort: SkillSortOrder;
  readonly featuredOnly: boolean;
}

export interface SkillCategoryGroup {
  readonly category: SkillCategory;
  readonly skills: readonly ProfessionalSkill[];
  readonly count: number;
}

export interface SkillCatalogueStatistics {
  readonly totalSkills: number;
  readonly totalCategories: number;
  readonly totalRoles: number;
  readonly featuredSkills: number;
  readonly classificationCounts: Readonly<Record<SkillClassification, number>>;
  readonly statusCounts: Readonly<Record<SkillStatus, number>>;
}
