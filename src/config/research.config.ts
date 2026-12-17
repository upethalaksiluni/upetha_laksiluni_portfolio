import type {
  ResearchApprovalStatus,
  ResearchCategoryDefinition,
  ResearchCategoryId,
  ResearchDocumentType,
  ResearchEvidenceVerification,
  ResearchFilters,
  ResearchImageKind,
  ResearchMethodologyApproach,
  ResearchPublicationStatus,
  ResearchSortOrder,
  ResearchStatus,
  ResearchTechnologyId,
  ResearchTechnologyUsage,
  ResearchType,
  ResearchValidationStatus,
} from "@/types/research";

export const RESEARCH_CATEGORIES = {
  "wearable-technologies": {
    name: "Wearable Technologies",
    description:
      "Wearable computing, intelligent sensing, usability and human-centred safety research.",
    icon: "watch",
    displayOrder: 1,
  },

  "artificial-intelligence": {
    name: "Artificial Intelligence",
    description: "Intelligent systems, machine learning concepts and AI-assisted applications.",
    icon: "brain-circuit",
    displayOrder: 2,
  },

  cybersecurity: {
    name: "Cybersecurity",
    description: "Information protection, enterprise security, defensive mechanisms and privacy.",
    icon: "shield-check",
    displayOrder: 3,
  },

  cryptography: {
    name: "Cryptography",
    description:
      "Cryptographic communication, confidentiality, integrity and secure information exchange.",
    icon: "lock-keyhole",
    displayOrder: 4,
  },

  "augmented-reality": {
    name: "Augmented Reality",
    description: "Spatial visualisation, immersive interfaces and augmented digital experiences.",
    icon: "glasses",
    displayOrder: 5,
  },

  "intelligent-built-environment": {
    name: "Intelligent Built Environment",
    description:
      "Digital residential planning, connected environments and sustainable design concepts.",
    icon: "building",
    displayOrder: 6,
  },

  "human-centred-computing": {
    name: "Human-Centred Computing",
    description: "Human usability, accessibility, interaction design and responsible technology.",
    icon: "users",
    displayOrder: 7,
  },

  "systems-engineering": {
    name: "Systems Engineering",
    description:
      "Multidisciplinary system architecture, engineering feasibility and technology integration.",
    icon: "network",
    displayOrder: 8,
  },
} as const satisfies Readonly<Record<ResearchCategoryId, ResearchCategoryDefinition>>;

export const RESEARCH_TYPE_LABELS = {
  independent: "Independent Research",
  "undergraduate-dissertation": "Undergraduate Dissertation",
  "postgraduate-research": "Postgraduate Research",
  academic: "Academic Research",
  collaborative: "Collaborative Research",
  professional: "Professional Research",
} as const satisfies Readonly<Record<ResearchType, string>>;

export const RESEARCH_STATUS_LABELS = {
  proposed: "Proposed",
  ongoing: "Ongoing",
  completed: "Completed",
  paused: "Paused",
  archived: "Archived",
} as const satisfies Readonly<Record<ResearchStatus, string>>;

export const RESEARCH_STATUS_ORDER = {
  ongoing: 1,
  proposed: 2,
  completed: 3,
  paused: 4,
  archived: 5,
} as const satisfies Readonly<Record<ResearchStatus, number>>;

export const RESEARCH_PUBLICATION_LABELS = {
  draft: "Draft",
  "pending-review": "Pending Publication Review",
  "approved-public": "Approved for Public Display",
  withdrawn: "Withdrawn",
} as const satisfies Readonly<Record<ResearchPublicationStatus, string>>;

export const RESEARCH_EVIDENCE_LABELS = {
  "pending-review": "Pending Evidence Review",
  "self-reported": "Self-Reported",
  "source-reviewed": "Supporting Sources Reviewed",
} as const satisfies Readonly<Record<ResearchEvidenceVerification, string>>;

export const RESEARCH_VALIDATION_LABELS = {
  "not-assessed": "Validation Not Assessed",
  "conceptual-only": "Conceptual Framework",
  "literature-evaluated": "Literature-Based Evaluation",
  "prototype-evaluated": "Prototype Evaluated",
  "empirically-validated": "Empirically Validated",
} as const satisfies Readonly<Record<ResearchValidationStatus, string>>;

export const RESEARCH_VALIDATION_DESCRIPTIONS = {
  "not-assessed": "The scientific or technical validation status has not been established.",

  "conceptual-only":
    "The research describes a proposed concept or framework without demonstrated implementation effectiveness.",

  "literature-evaluated":
    "The research has been evaluated through relevant literature or existing evidence without establishing new experimental validation.",

  "prototype-evaluated":
    "A preliminary implementation has been evaluated within documented experimental conditions and limitations.",

  "empirically-validated":
    "The stated findings are supported by documented empirical evidence within their defined experimental scope.",
} as const satisfies Readonly<Record<ResearchValidationStatus, string>>;

export const RESEARCH_APPROVAL_LABELS = {
  "pending-review": "Pending Approval",
  approved: "Approved",
  rejected: "Not Approved",
} as const satisfies Readonly<Record<ResearchApprovalStatus, string>>;

export const RESEARCH_METHODOLOGY_LABELS = {
  "secondary-data-only": "Secondary-Data-Only Research",
  "primary-data": "Primary-Data Research",
  "mixed-data": "Combined Primary and Secondary Data",
  "conceptual-design": "Conceptual Framework Development",
  "not-confirmed": "Methodology Not Confirmed",
} as const satisfies Readonly<Record<ResearchMethodologyApproach, string>>;

export const RESEARCH_TECHNOLOGY_USAGE_LABELS = {
  proposed: "Proposed for Research",
  examined: "Examined in Research",
  evaluated: "Evaluated in Research",
} as const satisfies Readonly<Record<ResearchTechnologyUsage, string>>;

export const RESEARCH_TECHNOLOGY_LABELS = {
  "artificial-intelligence": "Artificial Intelligence",

  "machine-learning": "Machine Learning",

  "sensor-technologies": "Sensor Technologies",

  "sensor-fusion": "Sensor Fusion",

  "embedded-computing": "Embedded Computing",

  "wearable-systems": "Wearable Systems",

  "motion-analysis": "Motion Analysis",

  "energy-management": "Energy Management",

  "authenticated-encryption": "Authenticated Encryption",

  "aes-256-gcm": "AES-256-GCM",

  "data-fragmentation": "Data Fragmentation",

  "audio-steganography": "Audio Steganography",

  "defensive-decoys": "Defensive Decoy Mechanisms",

  honeytokens: "Honeytokens",

  "secure-communication": "Secure Communication",

  "key-management": "Cryptographic Key Management",

  "identity-and-access-management": "Identity and Access Management",

  "privacy-engineering": "Privacy Engineering",

  "augmented-reality": "Augmented Reality",

  "smart-glasses": "Wearable Smart Glasses",

  "building-information-modelling": "Building Information Modelling (BIM)",

  "internet-of-things": "Internet of Things (IoT)",

  "spatial-visualisation": "Spatial Visualisation",

  "residential-automation": "Residential Automation",

  "energy-efficiency": "Energy Efficiency",

  "human-centred-design": "Human-Centred Design",
} as const satisfies Readonly<Record<ResearchTechnologyId, string>>;

export const RESEARCH_IMAGE_KIND_LABELS = {
  "conceptual-illustration": "Conceptual Illustration",
  "conceptual-diagram": "Conceptual Framework Diagram",
  "methodology-diagram": "Research Methodology Diagram",
  "architecture-diagram": "Architecture Diagram",
  "research-poster": "Research Poster",
  "presentation-slide": "Presentation Slide",
  photograph: "Photograph",
  other: "Supporting Research Image",
} as const satisfies Readonly<Record<ResearchImageKind, string>>;

export const RESEARCH_DOCUMENT_TYPE_LABELS = {
  abstract: "Research Abstract",
  proposal: "Research Proposal",
  presentation: "Research Presentation",
  "research-paper": "Research Paper",
  "technical-report": "Technical Report",
  "literature-review": "Literature Review",
  "research-poster": "Research Poster",
  "supporting-document": "Supporting Document",
} as const satisfies Readonly<Record<ResearchDocumentType, string>>;

export const RESEARCH_SORT_OPTIONS = [
  {
    id: "featured",
    label: "Featured First",
  },
  {
    id: "alphabetical",
    label: "Name: A–Z",
  },
  {
    id: "newest",
    label: "Newest First",
  },
  {
    id: "category",
    label: "Research Category",
  },
  {
    id: "status",
    label: "Research Status",
  },
] as const satisfies readonly {
  readonly id: ResearchSortOrder;
  readonly label: string;
}[];

export const DEFAULT_RESEARCH_FILTERS = {
  query: "",
  category: "all",
  type: "all",
  status: "all",
  technology: "all",
  sort: "featured",
  featuredOnly: false,
} as const satisfies ResearchFilters;

export const RESEARCH_CONFIG = {
  sectionId: "research",

  route: "/research",

  searchMaxLength: 160,

  featuredLimit: 3,

  relatedResearchLimit: 3,

  relatedProjectLimit: 3,

  researchPerPage: 9,

  showEmptyCategories: false,

  publication: {
    defaultStatus: "draft",

    publicStatus: "approved-public",

    defaultVerification: "pending-review",

    defaultValidation: "not-assessed",

    defaultAssetApproval: "pending-review",

    defaultIndexable: false,
  },

  gallery: {
    assetRoot: "/images/research/",

    supportedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".avif"],

    thumbnailAspectRatio: "16 / 10",

    enableKeyboardNavigation: true,

    requireAlternativeText: true,

    requireCaption: true,

    requirePublicationApproval: true,
  },

  documents: {
    assetRoot: "/documents/research/",

    supportedExtensions: [".pdf"],

    supportedMediaTypes: ["application/pdf"],

    requirePublicationApproval: true,

    defaultAllowPreview: false,

    defaultAllowDownload: false,
  },

  security: {
    canonicalSlugPattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/u,

    canonicalAssetStemPattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/u,

    allowedExternalProtocols: ["https:"],

    allowExternalCredentials: false,

    allowExternalPorts: false,

    allowEncodedLocalAssetPaths: false,

    requirePublicAssetApproval: true,
  },

  defaultFilters: DEFAULT_RESEARCH_FILTERS,
} as const satisfies {
  readonly sectionId: "research";
  readonly route: "/research";

  readonly searchMaxLength: number;
  readonly featuredLimit: number;
  readonly relatedResearchLimit: number;
  readonly relatedProjectLimit: number;
  readonly researchPerPage: number;

  readonly showEmptyCategories: boolean;

  readonly publication: {
    readonly defaultStatus: ResearchPublicationStatus;
    readonly publicStatus: ResearchPublicationStatus;
    readonly defaultVerification: ResearchEvidenceVerification;
    readonly defaultValidation: ResearchValidationStatus;
    readonly defaultAssetApproval: ResearchApprovalStatus;
    readonly defaultIndexable: boolean;
  };

  readonly gallery: {
    readonly assetRoot: string;
    readonly supportedExtensions: readonly string[];
    readonly thumbnailAspectRatio: string;
    readonly enableKeyboardNavigation: boolean;
    readonly requireAlternativeText: boolean;
    readonly requireCaption: boolean;
    readonly requirePublicationApproval: boolean;
  };

  readonly documents: {
    readonly assetRoot: string;
    readonly supportedExtensions: readonly string[];
    readonly supportedMediaTypes: readonly string[];
    readonly requirePublicationApproval: boolean;
    readonly defaultAllowPreview: boolean;
    readonly defaultAllowDownload: boolean;
  };

  readonly security: {
    readonly canonicalSlugPattern: RegExp;
    readonly canonicalAssetStemPattern: RegExp;
    readonly allowedExternalProtocols: readonly string[];
    readonly allowExternalCredentials: boolean;
    readonly allowExternalPorts: boolean;
    readonly allowEncodedLocalAssetPaths: boolean;
    readonly requirePublicAssetApproval: boolean;
  };

  readonly defaultFilters: ResearchFilters;
};
