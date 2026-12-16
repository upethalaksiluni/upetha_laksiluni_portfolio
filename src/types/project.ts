export type ProjectCategoryId =
  | "full-stack"
  | "backend"
  | "frontend"
  | "artificial-intelligence"
  | "enterprise-saas"
  | "automation"
  | "mobile"
  | "desktop"
  | "developer-tooling"
  | "research-development";

export type ProjectStatus =
  | "completed"
  | "in-development"
  | "prototype"
  | "academic-project"
  | "conceptual-design"
  | "archived";

export type ProjectType =
  "independent" | "academic" | "collaborative" | "professional" | "research";

export type ProjectImplementationStatus = "implemented" | "in-progress" | "planned" | "proposed";

export type ProjectVerification = "verified" | "self-reported" | "pending-review";

export type ProjectRepositoryRole =
  | "main"
  | "frontend"
  | "backend"
  | "ai-service"
  | "mobile"
  | "infrastructure"
  | "documentation"
  | "supporting";

export type ProjectEvidenceType =
  | "repository"
  | "documentation"
  | "screenshot"
  | "demonstration"
  | "test-report"
  | "academic-record"
  | "self-reported";

export type ProjectLinkType =
  | "live-demo"
  | "documentation"
  | "technical-report"
  | "presentation"
  | "api-documentation"
  | "video-demonstration";

export type ProjectSortOrder = "featured" | "alphabetical" | "newest" | "category" | "status";

export type ProjectTechnologyLayer =
  | "language"
  | "frontend"
  | "backend"
  | "database"
  | "artificial-intelligence"
  | "cloud"
  | "devops"
  | "security"
  | "testing"
  | "integration"
  | "tooling"
  | "other";

export type ProjectGalleryCategory =
  | "overview"
  | "interface"
  | "dashboard"
  | "feature"
  | "architecture"
  | "database"
  | "api"
  | "testing"
  | "mobile"
  | "deployment"
  | "other";

export interface ProjectCategory {
  readonly id: ProjectCategoryId;
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly displayOrder: number;
}

export interface ProjectStatusDefinition {
  readonly id: ProjectStatus;
  readonly label: string;
  readonly description: string;
  readonly displayOrder: number;
}

export interface ProjectDevelopmentPeriod {
  readonly startDate?: string;
  readonly endDate?: string;
  readonly label?: string;
}

export interface ProjectTechnology {
  readonly id: string;
  readonly name: string;
  readonly layer: ProjectTechnologyLayer;
  readonly skillId?: string;
  readonly version?: string;
  readonly status: ProjectImplementationStatus;
  readonly verification: ProjectVerification;
  readonly description?: string;
  readonly featured: boolean;
}

export interface ProjectImage {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption?: string;
}

export interface ProjectGalleryImage extends ProjectImage {
  readonly category: ProjectGalleryCategory;
  readonly displayOrder: number;
  readonly visible: boolean;
  readonly verification: ProjectVerification;
}

export interface ProjectRepository {
  readonly id: string;
  readonly name: string;
  readonly href: string;
  readonly role: ProjectRepositoryRole;
  readonly description?: string;
  readonly verification: ProjectVerification;
  readonly displayOrder: number;
  readonly visible: boolean;
}

export interface ProjectResourceLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly type: ProjectLinkType;
  readonly description?: string;
  readonly verification: ProjectVerification;
  readonly displayOrder: number;
  readonly visible: boolean;
}

export interface ProjectEvidence {
  readonly id: string;
  readonly type: ProjectEvidenceType;
  readonly title: string;
  readonly description: string;
  readonly href?: string;
  readonly referenceId?: string;
  readonly verification: ProjectVerification;
  readonly visible: boolean;
}

export interface ProjectFeature {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: ProjectImplementationStatus;
  readonly verification: ProjectVerification;
  readonly evidenceIds: readonly string[];
  readonly displayOrder: number;
}

export interface ProjectTechnicalSection {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: ProjectImplementationStatus;
  readonly verification: ProjectVerification;
  readonly evidenceIds: readonly string[];
  readonly displayOrder: number;
}

export interface ProjectEngineeringDecision {
  readonly id: string;
  readonly title: string;
  readonly context: string;
  readonly decision: string;
  readonly rationale: string;
  readonly tradeOffs: readonly string[];
  readonly status: ProjectImplementationStatus;
  readonly verification: ProjectVerification;
  readonly evidenceIds: readonly string[];
}

export interface ProjectArchitectureComponent {
  readonly id: string;
  readonly name: string;
  readonly responsibility: string;
  readonly technologies: readonly string[];
  readonly status: ProjectImplementationStatus;
  readonly verification: ProjectVerification;
}

export interface ProjectArchitectureConnection {
  readonly id: string;
  readonly sourceId: string;
  readonly targetId: string;
  readonly label?: string;
  readonly protocol?: string;
  readonly bidirectional: boolean;
}

export interface ProjectArchitectureDiagram extends ProjectImage {
  readonly description?: string;
  readonly status: ProjectImplementationStatus;
  readonly verification: ProjectVerification;
  readonly displayOrder: number;
  readonly visible: boolean;
}

export interface ProjectArchitecture {
  readonly summary: string;
  readonly components: readonly ProjectArchitectureComponent[];
  readonly connections: readonly ProjectArchitectureConnection[];
  readonly diagrams: readonly ProjectArchitectureDiagram[];
}

export interface ProjectSEO {
  readonly title?: string;
  readonly description?: string;
  readonly keywords: readonly string[];
  readonly socialImage?: ProjectImage;
  readonly indexable: boolean;
}

export interface ProfessionalProject {
  readonly id: string;
  readonly slug: string;

  readonly title: string;
  readonly subtitle?: string;
  readonly summary: string;
  readonly description: string;

  readonly category: ProjectCategoryId;
  readonly secondaryCategories: readonly ProjectCategoryId[];

  readonly status: ProjectStatus;
  readonly type: ProjectType;
  readonly period?: ProjectDevelopmentPeriod;

  readonly personalRole: string;
  readonly problemStatement?: string;
  readonly solution?: string;

  readonly technologies: readonly ProjectTechnology[];
  readonly features: readonly ProjectFeature[];

  readonly architecture?: ProjectArchitecture;

  readonly engineeringDecisions: readonly ProjectEngineeringDecision[];

  readonly personalContributions: readonly ProjectTechnicalSection[];
  readonly implementationDetails: readonly ProjectTechnicalSection[];
  readonly technicalChallenges: readonly ProjectTechnicalSection[];
  readonly securityConsiderations: readonly ProjectTechnicalSection[];
  readonly testing: readonly ProjectTechnicalSection[];

  readonly limitations: readonly string[];
  readonly futureImprovements: readonly string[];
  readonly learningOutcomes: readonly string[];

  readonly coverImage?: ProjectImage;
  readonly gallery: readonly ProjectGalleryImage[];

  readonly repositories: readonly ProjectRepository[];
  readonly resources: readonly ProjectResourceLink[];

  readonly relatedProjectIds: readonly string[];
  readonly relatedSkillIds: readonly string[];
  readonly relatedExperienceIds: readonly string[];
  readonly relatedResearchIds: readonly string[];

  readonly evidence: readonly ProjectEvidence[];

  readonly verification: ProjectVerification;
  readonly featured: boolean;
  readonly displayOrder: number;

  readonly published: boolean;
  readonly lastUpdated?: string;

  readonly seo: ProjectSEO;
}

export interface ProjectFilters {
  readonly query: string;
  readonly category: ProjectCategoryId | "all";
  readonly status: ProjectStatus | "all";
  readonly technology: string | "all";
  readonly type: ProjectType | "all";
  readonly sort: ProjectSortOrder;
  readonly featuredOnly: boolean;
}

export interface ProjectCatalogueStatistics {
  readonly totalProjects: number;
  readonly totalCategories: number;
  readonly featuredProjects: number;
  readonly totalTechnologies: number;
  readonly totalRepositories: number;
  readonly statusCounts: Readonly<Record<ProjectStatus, number>>;
}

export interface ProjectCategoryGroup {
  readonly category: ProjectCategory;
  readonly projects: readonly ProfessionalProject[];
  readonly count: number;
}

export interface ProjectNavigation {
  readonly previous?: ProfessionalProject;
  readonly next?: ProfessionalProject;
}
