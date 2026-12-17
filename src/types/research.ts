export type ResearchCategoryId =
  | "wearable-technologies"
  | "artificial-intelligence"
  | "cybersecurity"
  | "cryptography"
  | "augmented-reality"
  | "intelligent-built-environment"
  | "human-centred-computing"
  | "systems-engineering";

export type ResearchType =
  | "independent"
  | "undergraduate-dissertation"
  | "postgraduate-research"
  | "academic"
  | "collaborative"
  | "professional";

export type ResearchStatus = "proposed" | "ongoing" | "completed" | "paused" | "archived";

export type ResearchPublicationStatus =
  "draft" | "pending-review" | "approved-public" | "withdrawn";

export type ResearchEvidenceVerification = "pending-review" | "self-reported" | "source-reviewed";

export type ResearchValidationStatus =
  | "not-assessed"
  | "conceptual-only"
  | "literature-evaluated"
  | "prototype-evaluated"
  | "empirically-validated";

export type ResearchApprovalStatus = "pending-review" | "approved" | "rejected";

export type ResearchMethodologyApproach =
  "secondary-data-only" | "primary-data" | "mixed-data" | "conceptual-design" | "not-confirmed";

export type ResearchTechnologyUsage = "proposed" | "examined" | "evaluated";

export type ResearchSortOrder = "featured" | "alphabetical" | "newest" | "category" | "status";

export type ResearchTechnologyId =
  | "artificial-intelligence"
  | "machine-learning"
  | "sensor-technologies"
  | "sensor-fusion"
  | "embedded-computing"
  | "wearable-systems"
  | "motion-analysis"
  | "energy-management"
  | "authenticated-encryption"
  | "aes-256-gcm"
  | "data-fragmentation"
  | "audio-steganography"
  | "defensive-decoys"
  | "honeytokens"
  | "secure-communication"
  | "key-management"
  | "identity-and-access-management"
  | "privacy-engineering"
  | "augmented-reality"
  | "smart-glasses"
  | "building-information-modelling"
  | "internet-of-things"
  | "spatial-visualisation"
  | "residential-automation"
  | "energy-efficiency"
  | "human-centred-design";

export type ResearchImageKind =
  | "conceptual-illustration"
  | "conceptual-diagram"
  | "methodology-diagram"
  | "architecture-diagram"
  | "research-poster"
  | "presentation-slide"
  | "photograph"
  | "other";

export type ResearchDocumentType =
  | "abstract"
  | "proposal"
  | "presentation"
  | "research-paper"
  | "technical-report"
  | "literature-review"
  | "research-poster"
  | "supporting-document";

export type ResearchReferenceType =
  | "journal-article"
  | "conference-paper"
  | "book"
  | "thesis"
  | "technical-standard"
  | "government-publication"
  | "technical-documentation"
  | "website"
  | "other";

export type ResearchEvidenceType =
  | "academic-document"
  | "research-documentation"
  | "literature"
  | "conceptual-artefact"
  | "prototype-documentation"
  | "evaluation-report"
  | "self-reported";

export interface ResearchCategoryDefinition {
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly displayOrder: number;
}

export interface ResearchPeriod {
  readonly startDate?: string;
  readonly endDate?: string;
  readonly label?: string;
}

export interface ResearchAcademicContext {
  readonly programme?: string;
  readonly moduleCode?: string;
  readonly moduleName?: string;
  readonly awardingInstitution?: string;
  readonly deliveryInstitution?: string;
  readonly academicYear?: string;
}

export interface ResearchTechnology {
  readonly id: ResearchTechnologyId;
  readonly usage: ResearchTechnologyUsage;
  readonly description?: string;
  readonly relatedSkillId?: string;
  readonly featured: boolean;
}

export interface ResearchImage {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption: string;
  readonly kind: ResearchImageKind;
  readonly approval: ResearchApprovalStatus;
  readonly verification: ResearchEvidenceVerification;
  readonly displayOrder: number;
}

export interface ResearchReference {
  readonly id: string;
  readonly type: ResearchReferenceType;
  readonly citation: string;
  readonly title: string;
  readonly publicationYear?: number;
  readonly doi?: string;
  readonly href?: string;
  readonly approval: ResearchApprovalStatus;
  readonly verification: ResearchEvidenceVerification;
  readonly displayOrder: number;
}

interface ResearchDocumentBase {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly type: ResearchDocumentType;
  readonly href: string;
  readonly mediaType: "application/pdf";
  readonly downloadFileName?: string;
  readonly fileSizeBytes?: number;
  readonly pageCount?: number;
  readonly approval: ResearchApprovalStatus;
  readonly verification: ResearchEvidenceVerification;

  /*
   * These settings describe the permitted website controls.
   * They are not access-control mechanisms.
   */
  readonly allowPreview: boolean;
  readonly allowDownload: boolean;

  readonly displayOrder: number;
}

export interface LocalResearchDocument extends ResearchDocumentBase {
  readonly source: "local";
}

export interface ExternalResearchDocument extends ResearchDocumentBase {
  readonly source: "external";
}

export type ResearchDocument = LocalResearchDocument | ExternalResearchDocument;

export interface ResearchEvidence {
  readonly id: string;
  readonly type: ResearchEvidenceType;
  readonly title: string;
  readonly description: string;
  readonly referenceIds: readonly string[];
  readonly documentIds: readonly string[];
  readonly imageIds: readonly string[];
  readonly verification: ResearchEvidenceVerification;
  readonly approval: ResearchApprovalStatus;
  readonly displayOrder: number;
}

export interface ResearchSection {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly referenceIds: readonly string[];
  readonly evidenceIds: readonly string[];
  readonly displayOrder: number;
}

export interface ResearchMethodology {
  readonly approach: ResearchMethodologyApproach;
  readonly summary: string;
  readonly researchDesign?: string;
  readonly dataCollection?: string;
  readonly analysisApproach?: string;
  readonly referenceIds: readonly string[];
  readonly evidenceIds: readonly string[];
}

export interface ResearchConceptualFramework {
  readonly title: string;
  readonly description: string;

  /*
   * Diagram IDs refer to approved research images.
   * A conceptual diagram is not evidence of implementation.
   */
  readonly diagramIds: readonly string[];

  readonly referenceIds: readonly string[];
  readonly evidenceIds: readonly string[];
}

export interface ResearchFinding {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly validation: ResearchValidationStatus;
  readonly verification: ResearchEvidenceVerification;
  readonly referenceIds: readonly string[];
  readonly evidenceIds: readonly string[];
  readonly approval: ResearchApprovalStatus;
  readonly displayOrder: number;
}

export interface ResearchSEO {
  readonly title?: string;
  readonly description?: string;
  readonly keywords: readonly string[];

  /*
   * This ID must resolve to the approved cover image
   * or an approved research gallery image.
   */
  readonly socialImageId?: string;

  /*
   * A true value does not override the application's
   * development-mode or publication restrictions.
   */
  readonly indexable: boolean;
}

export interface ResearchRecord {
  readonly id: string;
  readonly slug: string;

  /*
   * Preserve the full official research title.
   * An optional short title may be used on catalogue cards.
   */
  readonly title: string;
  readonly shortTitle?: string;
  readonly subtitle?: string;

  readonly summary: string;
  readonly description: string;

  readonly category: ResearchCategoryId;
  readonly secondaryCategories: readonly ResearchCategoryId[];

  readonly type: ResearchType;
  readonly status: ResearchStatus;
  readonly publicationStatus: ResearchPublicationStatus;
  readonly verification: ResearchEvidenceVerification;
  readonly validation: ResearchValidationStatus;

  readonly period?: ResearchPeriod;
  readonly academicContext?: ResearchAcademicContext;

  /*
   * Academic content should be sourced from reviewed
   * documents. Optional sections must remain absent
   * when reliable information is unavailable.
   */
  readonly abstract?: string;
  readonly background?: string;
  readonly problemStatement?: string;
  readonly aim?: string;

  readonly researchQuestions: readonly string[];
  readonly objectives: readonly string[];

  readonly methodology?: ResearchMethodology;

  readonly technologies: readonly ResearchTechnology[];
  readonly literatureOverview: readonly ResearchSection[];

  readonly conceptualFramework?: ResearchConceptualFramework;
  readonly findings: readonly ResearchFinding[];

  readonly limitations: readonly string[];
  readonly ethicalConsiderations: readonly string[];
  readonly safetyConsiderations: readonly string[];
  readonly futureWork: readonly string[];

  readonly coverImage?: ResearchImage;
  readonly gallery: readonly ResearchImage[];

  readonly documents: readonly ResearchDocument[];
  readonly references: readonly ResearchReference[];
  readonly evidence: readonly ResearchEvidence[];

  readonly relatedResearchIds: readonly string[];
  readonly relatedProjectIds: readonly string[];
  readonly relatedSkillIds: readonly string[];

  readonly featured: boolean;
  readonly displayOrder: number;
  readonly lastUpdated?: string;

  readonly seo: ResearchSEO;
}

export interface ResearchFilters {
  readonly query: string;
  readonly category: ResearchCategoryId | "all";
  readonly type: ResearchType | "all";
  readonly status: ResearchStatus | "all";
  readonly technology: ResearchTechnologyId | "all";
  readonly sort: ResearchSortOrder;
  readonly featuredOnly: boolean;
}

export interface ResearchCatalogueStatistics {
  readonly totalResearch: number;
  readonly featuredResearch: number;
  readonly totalCategories: number;
  readonly totalTechnologies: number;
  readonly statusCounts: Readonly<Record<ResearchStatus, number>>;
  readonly typeCounts: Readonly<Record<ResearchType, number>>;
}

export interface ResearchCategoryGroup {
  readonly category: ResearchCategoryId;
  readonly research: readonly ResearchRecord[];
  readonly count: number;
}

export interface ResearchNavigation {
  readonly previous?: ResearchRecord;
  readonly next?: ResearchRecord;
}
