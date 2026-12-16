import type {
  ProjectCategory,
  ProjectFilters,
  ProjectStatusDefinition,
  ProjectType,
} from "@/types/project";

export const PROJECT_CATEGORIES = [
  {
    id: "full-stack",
    name: "Full-Stack Development",
    description:
      "End-to-end applications integrating user interfaces, backend services and databases.",
    icon: "layers",
    displayOrder: 1,
  },
  {
    id: "backend",
    name: "Backend Engineering",
    description: "Server-side applications, APIs, distributed services and data processing.",
    icon: "server",
    displayOrder: 2,
  },
  {
    id: "frontend",
    name: "Frontend Engineering",
    description: "Responsive, accessible and interactive web interfaces.",
    icon: "monitor",
    displayOrder: 3,
  },
  {
    id: "artificial-intelligence",
    name: "Artificial Intelligence",
    description: "Intelligent applications, machine learning and AI-integrated systems.",
    icon: "brain-circuit",
    displayOrder: 4,
  },
  {
    id: "enterprise-saas",
    name: "Enterprise and SaaS",
    description: "Business applications, enterprise workflows and software-as-a-service platforms.",
    icon: "building",
    displayOrder: 5,
  },
  {
    id: "automation",
    name: "Business Process Automation",
    description: "Workflow automation, system integrations and operational productivity solutions.",
    icon: "workflow",
    displayOrder: 6,
  },
  {
    id: "mobile",
    name: "Mobile Development",
    description: "Mobile applications and mobile-oriented software solutions.",
    icon: "smartphone",
    displayOrder: 7,
  },
  {
    id: "desktop",
    name: "Desktop Applications",
    description: "Desktop software, programming applications and local computing solutions.",
    icon: "app-window",
    displayOrder: 8,
  },
  {
    id: "developer-tooling",
    name: "Developer Tools and Platforms",
    description: "Development utilities, engineering workflows and professional digital platforms.",
    icon: "terminal",
    displayOrder: 9,
  },
  {
    id: "research-development",
    name: "Research and Development",
    description: "Experimental systems, technical prototypes and research-driven concepts.",
    icon: "flask-conical",
    displayOrder: 10,
  },
] as const satisfies readonly ProjectCategory[];

export const PROJECT_STATUSES = [
  {
    id: "completed",
    label: "Completed",
    description: "The defined project implementation has been completed.",
    displayOrder: 1,
  },
  {
    id: "in-development",
    label: "In Development",
    description: "The project is currently undergoing active development.",
    displayOrder: 2,
  },
  {
    id: "prototype",
    label: "Prototype",
    description: "An experimental or preliminary implementation.",
    displayOrder: 3,
  },
  {
    id: "academic-project",
    label: "Academic Project",
    description: "A project developed within an educational context.",
    displayOrder: 4,
  },
  {
    id: "conceptual-design",
    label: "Conceptual Design",
    description: "A proposed design or architecture without a confirmed complete implementation.",
    displayOrder: 5,
  },
  {
    id: "archived",
    label: "Archived",
    description: "A historical project retained for documentation or professional reference.",
    displayOrder: 6,
  },
] as const satisfies readonly ProjectStatusDefinition[];

export const PROJECT_TYPES = [
  {
    id: "independent",
    label: "Independent Project",
  },
  {
    id: "academic",
    label: "Academic Project",
  },
  {
    id: "collaborative",
    label: "Collaborative Project",
  },
  {
    id: "professional",
    label: "Professional Project",
  },
  {
    id: "research",
    label: "Research Project",
  },
] as const satisfies readonly {
  readonly id: ProjectType;
  readonly label: string;
}[];

export const PROJECT_SORT_OPTIONS = [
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
    label: "Category",
  },
  {
    id: "status",
    label: "Project Status",
  },
] as const satisfies readonly {
  readonly id: ProjectFilters["sort"];
  readonly label: string;
}[];

export const PROJECT_TECHNOLOGY_LAYERS = [
  {
    id: "language",
    label: "Programming Languages",
  },
  {
    id: "frontend",
    label: "Frontend",
  },
  {
    id: "backend",
    label: "Backend",
  },
  {
    id: "database",
    label: "Databases",
  },
  {
    id: "artificial-intelligence",
    label: "Artificial Intelligence",
  },
  {
    id: "cloud",
    label: "Cloud Infrastructure",
  },
  {
    id: "devops",
    label: "DevOps",
  },
  {
    id: "security",
    label: "Security",
  },
  {
    id: "testing",
    label: "Testing and Quality Assurance",
  },
  {
    id: "integration",
    label: "System Integration",
  },
  {
    id: "tooling",
    label: "Development Tools",
  },
  {
    id: "other",
    label: "Other Technologies",
  },
] as const;

export const PROJECT_IMPLEMENTATION_LABELS = {
  implemented: "Implemented",
  "in-progress": "In Progress",
  planned: "Planned",
  proposed: "Proposed",
} as const;

export const PROJECT_VERIFICATION_LABELS = {
  verified: "Verified Evidence",
  "self-reported": "Self-Reported",
  "pending-review": "Pending Review",
} as const;

export const DEFAULT_PROJECT_FILTERS = {
  query: "",
  category: "all",
  status: "all",
  technology: "all",
  type: "all",
  sort: "featured",
  featuredOnly: false,
} as const satisfies ProjectFilters;

export const PROJECTS_CONFIG = {
  sectionId: "projects",
  route: "/projects",

  searchMaxLength: 160,

  featuredLimit: 4,
  relatedProjectLimit: 3,
  projectsPerPage: 9,

  showEmptyCategories: false,

  gallery: {
    assetRoot: "/images/projects/",
    supportedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".avif"],
    thumbnailAspectRatio: "16 / 10",
    enableKeyboardNavigation: true,
  },

  repositoryHosts: ["github.com"],

  defaultFilters: DEFAULT_PROJECT_FILTERS,
} as const;
