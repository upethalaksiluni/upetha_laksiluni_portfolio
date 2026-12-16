import { createProject, type CreateProjectInput } from "@/lib/projects/create-project";
import { getProjectCover } from "@/content/project-covers";

import type {
  ProfessionalProject,
  ProjectArchitectureComponent,
  ProjectCategoryId,
  ProjectEvidence,
  ProjectFeature,
  ProjectImplementationStatus,
  ProjectRepository,
  ProjectRepositoryRole,
  ProjectTechnicalSection,
  ProjectTechnology,
  ProjectTechnologyLayer,
  ProjectType,
} from "@/types/project";

/* =========================================================
   PROJECT CONTENT HELPERS
   ========================================================= */

const GITHUB_PROFILE = "https://github.com/upethalaksiluni";

function technology(
  id: string,
  name: string,
  layer: ProjectTechnologyLayer,
  status: ProjectImplementationStatus = "implemented",
  featured = true,
  description?: string,
): ProjectTechnology {
  return {
    id,
    name,
    layer,
    status,
    featured,
    description,
    verification: "self-reported",
  };
}

function repository(
  id: string,
  name: string,
  repositoryName: string,
  role: ProjectRepositoryRole,
  displayOrder: number,
  description?: string,
): ProjectRepository {
  return {
    id,
    name,
    href: `${GITHUB_PROFILE}/${repositoryName}`,
    role,
    description,
    displayOrder,
    verification: "self-reported",
    visible: true,
  };
}

function repositoryEvidence(item: ProjectRepository): ProjectEvidence {
  return {
    id: `evidence-${item.id}`,
    type: "repository",
    title: item.name,
    description:
      "Repository reference supplied by the portfolio owner. Implementation details require source-code review.",
    href: item.href,
    verification: item.verification,
    visible: item.visible,
  };
}

function selfReportedEvidence(id: string, title: string, description: string): ProjectEvidence {
  return {
    id,
    type: "self-reported",
    title,
    description,
    verification: "self-reported",
    visible: true,
  };
}

function technicalSection(
  id: string,
  title: string,
  description: string,
  displayOrder: number,
  status: ProjectImplementationStatus = "implemented",
  evidenceIds: readonly string[] = [],
): ProjectTechnicalSection {
  return {
    id,
    title,
    description,
    displayOrder,
    status,
    evidenceIds,
    verification: "self-reported",
  };
}

function feature(
  id: string,
  title: string,
  description: string,
  displayOrder: number,
  status: ProjectImplementationStatus = "implemented",
  evidenceIds: readonly string[] = [],
): ProjectFeature {
  return {
    id,
    title,
    description,
    displayOrder,
    status,
    evidenceIds,
    verification: "self-reported",
  };
}

function architectureComponent(
  id: string,
  name: string,
  responsibility: string,
  technologies: readonly string[],
  status: ProjectImplementationStatus = "implemented",
): ProjectArchitectureComponent {
  return {
    id,
    name,
    responsibility,
    technologies,
    status,
    verification: "self-reported",
  };
}

/* =========================================================
   01. SKILLBRIDGE AI
   ========================================================= */

const skillBridgeRepositories = [
  repository(
    "skillbridge-backend",
    "SkillBridge AI Backend",
    "SkillBridgeAI-Backend",
    "backend",
    1,
    "Java and Spring Boot backend application.",
  ),

  repository(
    "skillbridge-frontend",
    "SkillBridge AI Frontend",
    "SkillBridge-AI-Frontend",
    "frontend",
    2,
    "React-based application interface.",
  ),

  repository(
    "skillbridge-python",
    "SkillBridge AI Python Service",
    "SkillBridge-AI-Python",
    "ai-service",
    3,
    "Python-based AI service implementation.",
  ),
] satisfies readonly ProjectRepository[];

const skillBridgeAI = createProject({
  id: "skillbridge-ai",
  coverImage: getProjectCover("skillbridge-ai"),

  title: "SkillBridge AI",

  subtitle: "AI-Integrated Employability and Recruitment Platform",

  summary:
    "A distributed full-stack application combining Java backend services, React interfaces and Python AI services to support employability and recruitment workflows.",

  description:
    "SkillBridge AI explores the integration of artificial intelligence with modern recruitment and employability systems. The project combines a distributed backend, a web application interface and a separate Python service within a multi-technology software architecture.",

  category: "artificial-intelligence",

  secondaryCategories: ["full-stack", "backend"],

  status: "in-development",

  type: "independent",

  personalRole: "Software development and system integration",

  problemStatement:
    "Recruitment and employability platforms need to manage application data, user interactions and intelligent processing while maintaining a maintainable software architecture.",

  solution:
    "Combine a React application, Spring Boot backend services and Python AI services, supported by persistent storage, caching, messaging and authentication technologies.",

  technologies: [
    technology("java", "Java", "language"),

    technology("spring-boot", "Spring Boot", "backend"),

    technology("react", "React", "frontend"),

    technology("python", "Python", "language"),

    technology("postgresql", "PostgreSQL", "database"),

    technology("redis", "Redis", "database", "implemented", false),

    technology("rabbitmq", "RabbitMQ", "integration", "implemented", false),

    technology("flyway", "Flyway", "database", "implemented", false),

    technology("jwt", "JWT", "security", "implemented", false),

    technology("microservices", "Microservices", "backend"),
  ],

  features: [
    feature(
      "distributed-backend",
      "Distributed Backend Services",
      "Backend functionality organised using Java and Spring Boot services.",
      1,
      "implemented",
      ["evidence-skillbridge-backend"],
    ),

    feature(
      "web-interface",
      "Web Application Interface",
      "React-based frontend integrated with application services.",
      2,
      "implemented",
      ["evidence-skillbridge-frontend"],
    ),

    feature(
      "ai-integration",
      "AI Service Integration",
      "Python services incorporated into the wider application architecture.",
      3,
      "implemented",
      ["evidence-skillbridge-python"],
    ),

    feature(
      "authentication",
      "Token-Based Authentication",
      "JWT-based authentication within the application.",
      4,
    ),

    feature(
      "data-management",
      "Persistent Data Management",
      "PostgreSQL-based storage and Flyway database migration management.",
      5,
    ),

    feature(
      "service-messaging",
      "Service Messaging",
      "RabbitMQ integration supporting distributed application communication.",
      6,
    ),
  ],

  architecture: {
    summary:
      "High-level representation of the reported frontend, backend, AI service and supporting data technologies. Exact service topology and communication protocols remain subject to repository review.",

    components: [
      architectureComponent(
        "frontend",
        "Web Application",
        "Provides the application interface and user interactions.",
        ["React"],
      ),

      architectureComponent(
        "backend",
        "Backend Services",
        "Provides application logic and backend processing.",
        ["Java", "Spring Boot"],
      ),

      architectureComponent(
        "ai-service",
        "AI Service",
        "Provides Python-based intelligent processing capabilities.",
        ["Python"],
      ),

      architectureComponent(
        "database",
        "Persistent Storage",
        "Stores application data and supports schema management.",
        ["PostgreSQL", "Flyway"],
      ),

      architectureComponent(
        "cache",
        "Caching Technology",
        "Supports application data-access requirements.",
        ["Redis"],
      ),

      architectureComponent(
        "messaging",
        "Messaging Infrastructure",
        "Supports asynchronous communication requirements.",
        ["RabbitMQ"],
      ),
    ],

    connections: [],

    diagrams: [],
  },

  personalContributions: [
    technicalSection(
      "backend-development",
      "Backend Development",
      "Development of Java and Spring Boot application services.",
      1,
    ),

    technicalSection(
      "frontend-integration",
      "Frontend Integration",
      "Integration of React application interfaces with backend functionality.",
      2,
    ),

    technicalSection(
      "ai-service-development",
      "AI Service Integration",
      "Integration of Python-based services within the distributed application.",
      3,
    ),
  ],

  securityConsiderations: [
    technicalSection(
      "token-authentication",
      "Authentication",
      "The project reports JWT-based authentication. Token lifecycle, authorization rules and security testing require detailed source review.",
      1,
    ),
  ],

  limitations: [
    "Production deployment and operational performance have not been independently verified.",
    "Detailed service boundaries and AI model evaluation require repository review.",
    "Project completion status remains subject to confirmation.",
  ],

  futureImprovements: [
    "Document the complete service topology.",
    "Validate authentication and authorization behaviour.",
    "Add reproducible integration and performance evidence.",
    "Document AI service evaluation and limitations.",
  ],

  learningOutcomes: [
    "Distributed application development.",
    "Integration of Java, React and Python services.",
    "Database, messaging and caching technologies.",
    "Multi-technology software architecture.",
  ],

  repositories: skillBridgeRepositories,

  evidence: [
    selfReportedEvidence(
      "skillbridge-cv",
      "Professional Project Description",
      "The professional CV describes a distributed application using Java, Spring Boot, React, Python, PostgreSQL, Redis, RabbitMQ, Flyway and JWT.",
    ),

    ...skillBridgeRepositories.map(repositoryEvidence),
  ],

  relatedProjectIds: ["worksphere", "ai-chat"],

  verification: "self-reported",

  featured: true,

  displayOrder: 1,

  published: true,

  seo: {
    title: "SkillBridge AI",

    description:
      "AI-integrated employability and recruitment software project using Spring Boot, React and Python.",

    keywords: [
      "SkillBridge AI",
      "Spring Boot",
      "React",
      "Python",
      "Microservices",
      "Artificial Intelligence",
    ],

    indexable: false,
  },
});

/* =========================================================
   02. WORKSPHERE
   ========================================================= */

const workSphereRepositories = [
  repository(
    "worksphere-main",
    "WorkSphere Rails SaaS",
    "worksphere-rails-saas",
    "main",
    1,
    "Ruby on Rails SaaS development repository.",
  ),
] satisfies readonly ProjectRepository[];

const workSphere = createProject({
  id: "worksphere",
  coverImage: getProjectCover("worksphere"),

  title: "WorkSphere",

  subtitle: "Multi-Tenant Project and Workforce Management SaaS",

  summary:
    "An ongoing Ruby on Rails and PostgreSQL software project exploring multi-tenant business applications and workforce management.",

  description:
    "WorkSphere is an ongoing software-as-a-service development project focused on business organisation, project management and workforce workflows. Its intended architecture explores multi-tenancy and modern Rails development practices.",

  category: "enterprise-saas",

  secondaryCategories: ["full-stack", "backend"],

  status: "in-development",

  type: "independent",

  personalRole: "Application development and architecture exploration",

  problemStatement:
    "Organisations need coordinated systems for managing projects, teams and operational information while maintaining appropriate separation between business workspaces.",

  solution:
    "Develop a Rails-based SaaS application with PostgreSQL and a proposed tenant-aware architecture for business management workflows.",

  technologies: [
    technology("ruby", "Ruby", "language", "in-progress"),

    technology("ruby-on-rails", "Ruby on Rails", "backend", "in-progress"),

    technology("postgresql", "PostgreSQL", "database", "in-progress"),

    technology("hotwire", "Hotwire", "frontend", "in-progress"),

    technology("turbo", "Turbo", "frontend", "in-progress", false),

    technology("stimulus", "Stimulus", "frontend", "in-progress", false),

    technology("tailwind-css", "Tailwind CSS", "frontend", "in-progress", false),
  ],

  features: [
    feature(
      "workspace-management",
      "Workspace Management",
      "Proposed organisation and management of business workspaces.",
      1,
      "planned",
    ),

    feature(
      "multi-tenancy",
      "Multi-Tenant Architecture",
      "Proposed separation of business tenants within a shared application.",
      2,
      "proposed",
    ),

    feature(
      "project-management",
      "Project Management",
      "Planned project organisation and tracking functionality.",
      3,
      "planned",
    ),

    feature(
      "task-management",
      "Task Management",
      "Planned task allocation and workflow management.",
      4,
      "planned",
    ),

    feature(
      "workforce-management",
      "Workforce Management",
      "Planned team and workforce coordination functionality.",
      5,
      "planned",
    ),

    feature(
      "access-control",
      "Role-Based Access Control",
      "Proposed authorization controls for business users.",
      6,
      "proposed",
    ),

    feature(
      "reporting",
      "Business Reporting",
      "Planned operational reporting and management insights.",
      7,
      "planned",
    ),
  ],

  architecture: {
    summary:
      "Proposed high-level Rails application architecture. Tenant isolation and business modules must be validated against the actual implementation.",

    components: [
      architectureComponent(
        "rails-application",
        "Rails Application",
        "Application processing and business logic.",
        ["Ruby", "Ruby on Rails"],
        "in-progress",
      ),

      architectureComponent(
        "web-interface",
        "Interactive Interface",
        "Web-based business application interactions.",
        ["Hotwire", "Turbo", "Stimulus"],
        "in-progress",
      ),

      architectureComponent(
        "database",
        "Database",
        "Persistent application and business information.",
        ["PostgreSQL"],
        "in-progress",
      ),

      architectureComponent(
        "tenant-boundary",
        "Tenant Isolation",
        "Proposed separation of tenant-specific information.",
        ["Multi-tenancy"],
        "proposed",
      ),
    ],

    connections: [],

    diagrams: [],
  },

  securityConsiderations: [
    technicalSection(
      "tenant-security",
      "Tenant Isolation",
      "Tenant-aware data access and cross-tenant isolation require implementation and dedicated security testing.",
      1,
      "proposed",
    ),

    technicalSection(
      "authorization",
      "Authorization",
      "Role-based access policies must be established and tested for business workflows.",
      2,
      "planned",
    ),
  ],

  limitations: [
    "The project remains under development.",
    "Planned business modules are not represented as completed features.",
    "Tenant isolation and production readiness have not been verified.",
  ],

  futureImprovements: [
    "Complete and validate the tenant-aware data model.",
    "Implement project and workforce management modules.",
    "Establish authorization and tenant-isolation tests.",
    "Document deployment and operational requirements.",
  ],

  learningOutcomes: [
    "Ruby and Ruby on Rails development.",
    "Multi-tenant architecture exploration.",
    "SaaS application design.",
    "Modern Rails frontend development.",
  ],

  repositories: workSphereRepositories,

  evidence: [
    selfReportedEvidence(
      "worksphere-cv",
      "Ongoing Project Description",
      "The professional CV identifies WorkSphere as an in-development Rails and PostgreSQL SaaS project.",
    ),

    ...workSphereRepositories.map(repositoryEvidence),
  ],

  relatedProjectIds: ["skillbridge-ai", "professional-portfolio"],

  verification: "self-reported",

  featured: true,

  displayOrder: 2,

  published: true,

  seo: {
    title: "WorkSphere SaaS",

    keywords: ["WorkSphere", "Ruby on Rails", "SaaS", "PostgreSQL", "Multi-tenancy"],

    indexable: false,
  },
});

/* =========================================================
   03. TRELLO–WHATSAPP AUTOMATION
   ========================================================= */

const automationRepositories = [
  repository(
    "trello-whatsapp-main",
    "Trello–WhatsApp Automation",
    "trello-whatsapp-automation",
    "main",
    1,
    "Python workflow automation repository.",
  ),
] satisfies readonly ProjectRepository[];

const trelloWhatsAppAutomation = createProject({
  id: "trello-whatsapp-automation",
  coverImage: getProjectCover("trello-whatsapp-automation"),

  title: "Trello–WhatsApp Automation",

  subtitle: "Business Workflow Automation and System Integration",

  summary:
    "A Python automation project integrating Trello REST APIs and browser automation to support scheduled communication workflows.",

  description:
    "The project explores automation of recurring project communication tasks by integrating Trello data retrieval with browser-based WhatsApp workflows. The reported implementation incorporates scheduling, retry mechanisms and structured logging.",

  category: "automation",

  secondaryCategories: ["backend", "developer-tooling"],

  status: "prototype",

  type: "independent",

  personalRole: "Automation development and system integration",

  problemStatement:
    "Repeatedly retrieving project information and communicating updates manually can introduce unnecessary operational effort and inconsistent reporting.",

  solution:
    "Use Python, Trello REST APIs and Selenium-based browser automation to coordinate recurring communication workflows.",

  technologies: [
    technology("python", "Python", "language"),

    technology(
      "selenium",
      "Selenium WebDriver",
      "testing",
      "implemented",
      true,
      "Used for browser automation rather than as evidence of a completed test suite.",
    ),

    technology("trello-rest-api", "Trello REST API", "integration"),

    technology("whatsapp-web", "WhatsApp Web", "integration"),
  ],

  features: [
    feature(
      "trello-integration",
      "Trello Integration",
      "Retrieval of project information using Trello REST APIs.",
      1,
    ),

    feature(
      "browser-automation",
      "Browser Automation",
      "Selenium-based browser interaction for communication workflows.",
      2,
    ),

    feature(
      "scheduled-workflows",
      "Scheduled Workflows",
      "Execution of recurring automation tasks.",
      3,
    ),

    feature(
      "retry-handling",
      "Retry Mechanisms",
      "Retry handling for selected automation operations.",
      4,
    ),

    feature(
      "structured-logging",
      "Structured Logging",
      "Logging to support automation monitoring and troubleshooting.",
      5,
    ),
  ],

  architecture: {
    summary:
      "High-level automation architecture based on the reported integration of Python, Trello APIs and Selenium browser workflows.",

    components: [
      architectureComponent(
        "trello",
        "Trello Data Source",
        "Provides project and task information.",
        ["Trello REST API"],
      ),

      architectureComponent(
        "automation-engine",
        "Automation Engine",
        "Coordinates data retrieval and automation workflows.",
        ["Python"],
      ),

      architectureComponent(
        "browser",
        "Browser Automation",
        "Supports browser-based communication interactions.",
        ["Selenium WebDriver"],
      ),

      architectureComponent(
        "communication",
        "Communication Interface",
        "Represents the intended communication destination.",
        ["WhatsApp Web"],
      ),
    ],

    connections: [
      {
        id: "trello-automation",
        sourceId: "trello",
        targetId: "automation-engine",
        label: "Project information",
        bidirectional: false,
      },

      {
        id: "automation-browser",
        sourceId: "automation-engine",
        targetId: "browser",
        label: "Automation workflow",
        bidirectional: false,
      },

      {
        id: "browser-communication",
        sourceId: "browser",
        targetId: "communication",
        label: "Browser interaction",
        bidirectional: false,
      },
    ],

    diagrams: [],
  },

  personalContributions: [
    technicalSection(
      "automation-development",
      "Python Automation Development",
      "Development of recurring workflow automation using Python.",
      1,
    ),

    technicalSection(
      "api-integration",
      "API Integration",
      "Integration of Trello REST API functionality.",
      2,
    ),

    technicalSection(
      "reliability-handling",
      "Reliability Handling",
      "Incorporation of retry mechanisms and structured logging.",
      3,
    ),
  ],

  securityConsiderations: [
    technicalSection(
      "credential-protection",
      "Credential Protection",
      "API credentials and browser session information must be protected from accidental disclosure.",
      1,
      "proposed",
    ),

    technicalSection(
      "communication-policy",
      "Communication Policy",
      "Any deployment must respect platform terms, user consent and applicable communication restrictions.",
      2,
      "proposed",
    ),
  ],

  limitations: [
    "Browser automation may be affected by external interface changes.",
    "Operational reliability and delivery success rates have not been independently measured.",
    "Production readiness and platform compliance require further assessment.",
  ],

  futureImprovements: [
    "Document failure and recovery behaviour.",
    "Validate configuration and credential management.",
    "Add reproducible automated test evidence.",
    "Evaluate supported communication integration alternatives.",
  ],

  learningOutcomes: [
    "Python automation development.",
    "REST API integration.",
    "Browser automation.",
    "Scheduling, retry handling and logging.",
  ],

  repositories: automationRepositories,

  evidence: [
    selfReportedEvidence(
      "trello-whatsapp-cv",
      "Automation Project Description",
      "The professional CV reports Python, Selenium, Trello REST APIs, scheduled workflows, retry mechanisms and structured logging.",
    ),

    ...automationRepositories.map(repositoryEvidence),
  ],

  relatedProjectIds: ["skillbridge-ai", "professional-portfolio"],

  verification: "self-reported",

  featured: true,

  displayOrder: 3,

  published: true,

  seo: {
    title: "Trello–WhatsApp Automation",

    keywords: ["Python", "Automation", "Selenium", "Trello API", "Workflow Integration"],

    indexable: false,
  },
});

/* =========================================================
   04. PROFESSIONAL PORTFOLIO
   ========================================================= */

const portfolioRepositories = [
  repository(
    "portfolio-main",
    "Professional Portfolio Repository",
    "upetha_portfolio1",
    "main",
    1,
    "Source repository for the professional portfolio platform.",
  ),
] satisfies readonly ProjectRepository[];

const professionalPortfolio = createProject({
  id: "professional-portfolio",
  coverImage: getProjectCover("professional-portfolio"),

  title: "Professional Portfolio",

  subtitle: "Extensible Personal Branding and Engineering Platform",

  summary:
    "A modular Next.js and TypeScript portfolio platform combining professional content management, responsive interfaces, interactive experiences and automated quality validation.",

  description:
    "The professional portfolio is an ongoing software engineering project designed to present technical skills, experience, projects, research and professional development through an extensible digital platform. The implementation prioritises reusable architecture, pure CSS, accessibility, performance and maintainable content.",

  category: "full-stack",

  secondaryCategories: ["frontend", "developer-tooling"],

  status: "in-development",

  type: "independent",

  personalRole: "Portfolio owner, software developer and technical design contributor",

  problemStatement:
    "A conventional static portfolio can become difficult to maintain as professional experience, technical capabilities and project evidence expand.",

  solution:
    "Develop a typed, modular portfolio architecture with reusable components, centralised content, responsive navigation, configurable visual behaviour and automated validation.",

  technologies: [
    technology("nextjs", "Next.js", "frontend"),

    technology("react", "React", "frontend"),

    technology("typescript", "TypeScript", "language"),

    technology("css", "CSS", "frontend"),

    technology("css-modules", "CSS Modules", "frontend"),

    technology("motion", "Motion", "frontend", "implemented", false),

    technology("vitest", "Vitest", "testing"),

    technology("playwright", "Playwright", "testing"),

    technology("axe-core", "axe-core", "testing", "implemented", false),

    technology("eslint", "ESLint", "tooling", "implemented", false),

    technology("prettier", "Prettier", "tooling", "implemented", false),

    technology("git", "Git", "tooling"),

    technology("github", "GitHub", "tooling"),
  ],

  features: [
    feature(
      "application-shell",
      "Responsive Application Shell",
      "Desktop sidebar, mobile navigation, shared header and footer.",
      1,
    ),

    feature(
      "theme-system",
      "Theme Management",
      "Dark and light visual themes with preference management.",
      2,
    ),

    feature(
      "animation-system",
      "Animation Preference Management",
      "Configurable animation behaviour and reduced-motion support.",
      3,
    ),

    feature(
      "professional-profile",
      "Professional Profile",
      "Structured professional introduction and About content.",
      4,
    ),

    feature(
      "experience-timeline",
      "Professional Experience",
      "Structured employment history and experience presentation.",
      5,
    ),

    feature(
      "skills-explorer",
      "Interactive Skills Explorer",
      "Category-based skills catalogue with search, filtering, pagination and technology icons.",
      6,
    ),

    feature(
      "project-catalogue",
      "Project Catalogue",
      "Extensible project content, filtering and case study architecture.",
      7,
      "in-progress",
    ),

    feature(
      "project-galleries",
      "Project Screenshot Galleries",
      "Individual project screenshot galleries and accessible image viewing.",
      8,
      "planned",
    ),

    feature(
      "research-section",
      "Research and Innovation",
      "Dedicated presentation of academic and independent research.",
      9,
      "planned",
    ),
  ],

  architecture: {
    summary:
      "A modular Next.js application using typed content records, reusable presentation components, global providers and automated quality validation.",

    components: [
      architectureComponent(
        "application-routes",
        "Application Routes",
        "Defines page-level application structure.",
        ["Next.js App Router"],
      ),

      architectureComponent(
        "content-system",
        "Content Management",
        "Stores structured professional content and configuration.",
        ["TypeScript"],
      ),

      architectureComponent(
        "ui-components",
        "Presentation Components",
        "Renders reusable and responsive user interfaces.",
        ["React", "CSS Modules"],
      ),

      architectureComponent(
        "providers",
        "Application Providers",
        "Coordinates theme and animation preferences.",
        ["React"],
      ),

      architectureComponent(
        "quality-validation",
        "Quality Validation",
        "Supports unit, browser and accessibility validation.",
        ["Vitest", "Playwright", "axe-core"],
      ),
    ],

    connections: [
      {
        id: "routes-content",
        sourceId: "application-routes",
        targetId: "content-system",
        label: "Content retrieval",
        bidirectional: false,
      },

      {
        id: "routes-components",
        sourceId: "application-routes",
        targetId: "ui-components",
        label: "Page composition",
        bidirectional: false,
      },

      {
        id: "providers-components",
        sourceId: "providers",
        targetId: "ui-components",
        label: "Visual preferences",
        bidirectional: false,
      },
    ],

    diagrams: [],
  },

  engineeringDecisions: [
    {
      id: "pure-css",

      title: "Pure CSS and CSS Modules",

      context:
        "The portfolio requires a maintainable custom visual design without dependency on a utility CSS framework.",

      decision: "Use global CSS design tokens and component-scoped CSS Modules.",

      rationale:
        "Maintain direct control over styling, responsive behaviour and reusable visual conventions.",

      tradeOffs: [
        "Requires consistent CSS organisation.",
        "Custom components require explicit responsive and accessibility styling.",
      ],

      status: "implemented",

      verification: "self-reported",

      evidenceIds: [],
    },

    {
      id: "typed-content",

      title: "Typed Content Architecture",

      context: "Professional content must expand without requiring repeated page redesign.",

      decision: "Use TypeScript interfaces, configuration records and content utilities.",

      rationale:
        "Separate content management from presentation and improve structural consistency.",

      tradeOffs: [
        "Content schema changes require coordinated updates.",
        "Publication and evidence policies require dedicated validation.",
      ],

      status: "implemented",

      verification: "self-reported",

      evidenceIds: [],
    },

    {
      id: "quality-gates",

      title: "Automated Quality Gates",

      context:
        "Changes to shared navigation and visual systems can introduce regressions across multiple routes.",

      decision:
        "Use TypeScript, ESLint, Prettier, Vitest and browser validation before development checkpoints.",

      rationale:
        "Identify structural, behavioural and visual regressions before accepting implementation batches.",

      tradeOffs: [
        "Validation increases development time.",
        "Automated testing does not replace manual usability assessment.",
      ],

      status: "implemented",

      verification: "self-reported",

      evidenceIds: ["portfolio-skills-checkpoint"],
    },
  ],

  testing: [
    technicalSection(
      "unit-regression",
      "Unit Regression",
      "The Skills implementation checkpoint recorded 615 passing unit tests across 13 test files.",
      1,
      "implemented",
      ["portfolio-skills-checkpoint"],
    ),

    technicalSection(
      "production-build",
      "Production Build",
      "The accepted Skills checkpoint successfully generated the implemented application routes using the Next.js production build.",
      2,
      "implemented",
      ["portfolio-skills-checkpoint"],
    ),

    technicalSection(
      "browser-validation",
      "Browser Validation",
      "The Chromium application shell validation recorded 30 passing scenarios at the Skills navigation checkpoint.",
      3,
      "implemented",
      ["portfolio-shell-checkpoint"],
    ),
  ],

  securityConsiderations: [
    technicalSection(
      "publication-policy",
      "Content Publication Controls",
      "Structured content records distinguish published and unpublished information. Confidential data must not be committed to the repository.",
      1,
    ),

    technicalSection(
      "safe-project-links",
      "Project Resource Validation",
      "Project utility functions enforce HTTPS external links, GitHub repository URL policies and local image-path restrictions. Behavioural validation remains pending.",
      2,
      "in-progress",
    ),
  ],

  limitations: [
    "The portfolio restructuring remains under development.",
    "Several planned professional sections are not yet implemented.",
    "Automated accessibility results do not establish complete WCAG compliance.",
    "Manual assistive-technology acceptance remains incomplete.",
  ],

  futureImprovements: [
    "Complete project case studies and screenshot galleries.",
    "Implement research and education sections.",
    "Complete professional credentials and leadership content.",
    "Complete SEO, performance and accessibility hardening.",
    "Validate the final public release.",
  ],

  learningOutcomes: [
    "Next.js application architecture.",
    "Type-safe content management.",
    "Responsive interface engineering.",
    "Accessible navigation and motion preferences.",
    "Automated regression testing.",
    "Incremental Git-based development.",
  ],

  repositories: portfolioRepositories,

  resources: [
    {
      id: "portfolio-existing-website",

      label: "Existing Portfolio Website",

      href: "https://upetha-laksiluni-portfolio.vercel.app",

      type: "live-demo",

      description:
        "Previously supplied portfolio website. It may not contain the current redevelopment branch.",

      verification: "self-reported",

      displayOrder: 1,

      visible: true,
    },
  ],

  evidence: [
    selfReportedEvidence(
      "portfolio-skills-checkpoint",
      "Skills Implementation Checkpoint",
      "Reported local validation: 615 passing unit tests, 13 passing test files and successful production build. Git checkpoint f52b4f49e99046d2827a6764a557c9fcd67c0d18.",
    ),

    selfReportedEvidence(
      "portfolio-shell-checkpoint",
      "Application Shell Validation",
      "Reported Chromium application shell validation: 30 passing scenarios and zero failed scenarios.",
    ),

    ...portfolioRepositories.map(repositoryEvidence),
  ],

  relatedProjectIds: ["skillbridge-ai", "worksphere"],

  verification: "self-reported",

  featured: true,

  displayOrder: 4,

  published: true,

  seo: {
    title: "Professional Portfolio Platform",

    keywords: [
      "Next.js",
      "React",
      "TypeScript",
      "Portfolio",
      "Accessibility",
      "Software Engineering",
    ],

    indexable: false,
  },
});

/* =========================================================
   05. AI CHAT
   ========================================================= */

const aiChatRepositories = [
  repository(
    "ai-chat-main",
    "AI Chat Repository",
    "AI_Chat",
    "main",
    1,
    "Java chat application repository.",
  ),
] satisfies readonly ProjectRepository[];

const aiChat = createProject({
  id: "ai-chat",
  coverImage: getProjectCover("ai-chat"),

  title: "AI Chat",

  subtitle: "Java Chat Application",

  summary: "A Java-based chat application project developed using a layered software architecture.",

  description:
    "AI Chat is a Java application project described in the professional CV as using a layered software architecture. Its detailed communication mechanisms, AI functionality and interface implementation remain subject to source-code review.",

  category: "desktop",

  secondaryCategories: ["backend"],

  status: "prototype",

  type: "independent",

  personalRole: "Java application development",

  technologies: [
    technology("java", "Java", "language"),

    technology("layered-architecture", "Layered Architecture", "backend"),
  ],

  features: [
    feature(
      "chat-application",
      "Chat Application",
      "Java-based chat application functionality.",
      1,
    ),

    feature(
      "layered-structure",
      "Layered Software Structure",
      "Application functionality organised using a layered architecture.",
      2,
    ),
  ],

  limitations: [
    "Detailed AI functionality has not been confirmed.",
    "Communication protocols and application interfaces require source review.",
    "Project completion and deployment status require confirmation.",
  ],

  futureImprovements: [
    "Review the repository implementation.",
    "Document the application architecture.",
    "Add screenshots and functional evidence.",
  ],

  learningOutcomes: [
    "Java application development.",
    "Layered software architecture.",
    "Application structure and separation of concerns.",
  ],

  repositories: aiChatRepositories,

  evidence: [
    selfReportedEvidence(
      "ai-chat-cv",
      "Java Project Description",
      "The professional CV identifies AI Chat as a Java application using a layered software architecture.",
    ),

    ...aiChatRepositories.map(repositoryEvidence),
  ],

  relatedProjectIds: ["skillbridge-ai"],

  verification: "self-reported",

  featured: false,

  displayOrder: 5,

  published: true,

  seo: {
    title: "AI Chat Application",

    keywords: ["Java", "Chat Application", "Layered Architecture"],

    indexable: false,
  },
});

/* =========================================================
   UNPUBLISHED PROJECT CANDIDATES
   ========================================================= */

interface PendingProjectInput {
  readonly id: string;
  readonly title: string;
  readonly category: ProjectCategoryId;
  readonly displayOrder: number;
  readonly type?: ProjectType;
  readonly repositories?: readonly ProjectRepository[];
}

function pendingProject(input: PendingProjectInput): ProfessionalProject {
  const project: CreateProjectInput = {
    id: input.id,
    coverImage: getProjectCover(input.id),

    title: input.title,

    summary: "Project candidate awaiting implementation and evidence review.",

    description:
      "This project is retained in the development catalogue for future content preparation. Its implementation, ownership, technologies and completion status must be confirmed before publication.",

    category: input.category,

    status: "conceptual-design",

    type: input.type ?? "independent",

    personalRole: "Pending confirmation",

    repositories: input.repositories ?? [],

    verification: "pending-review",

    featured: false,

    displayOrder: input.displayOrder,

    published: false,

    seo: {
      indexable: false,
    },
  };

  return createProject(project);
}

const pendingProjects = [
  pendingProject({
    id: "chatbox",
    title: "ChatBox",
    category: "full-stack",
    displayOrder: 6,
  }),

  pendingProject({
    id: "gallery-cafe",
    title: "The Gallery Café Website",
    category: "full-stack",
    displayOrder: 7,

    repositories: [
      {
        id: "gallery-cafe-main",
        name: "The Gallery Café Repository",
        href: `${GITHUB_PROFILE}/The-Gallery-Cafe`,
        role: "main",
        verification: "pending-review",
        displayOrder: 1,
        visible: false,
      },
    ],
  }),

  pendingProject({
    id: "sulochana-salon-website",
    title: "Sulochana Salon Website",
    category: "full-stack",
    displayOrder: 8,
  }),

  pendingProject({
    id: "sulochana-salon-mobile",
    title: "Sulochana Salon Mobile Application",
    category: "mobile",
    displayOrder: 9,
  }),

  pendingProject({
    id: "java-swing-todo",
    title: "Java Swing To-Do Application",
    category: "desktop",
    displayOrder: 10,
  }),

  pendingProject({
    id: "bank-account-simulation",
    title: "Bank Account Simulation System",
    category: "desktop",
    displayOrder: 11,
  }),

  pendingProject({
    id: "eco-tour",
    title: "Eco Tour",
    category: "full-stack",
    displayOrder: 12,
  }),

  pendingProject({
    id: "techfix",
    title: "TechFix",
    category: "full-stack",
    displayOrder: 13,
  }),

  pendingProject({
    id: "github-profile-optimization",
    title: "GitHub Profile Optimization and Analytics Stabilization",
    category: "developer-tooling",
    displayOrder: 14,
  }),
] satisfies readonly ProfessionalProject[];

/* =========================================================
   MASTER PROJECT CATALOGUE
   ========================================================= */

export const PROJECTS = [
  skillBridgeAI,
  workSphere,
  trelloWhatsAppAutomation,
  professionalPortfolio,
  aiChat,
  ...pendingProjects,
] as const satisfies readonly ProfessionalProject[];
