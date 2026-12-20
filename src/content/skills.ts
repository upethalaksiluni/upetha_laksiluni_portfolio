import { createSkillCatalogue, type SkillInput } from "@/lib/skills/create-skill";

import type {
  ProfessionalSkill,
  SkillCategoryId,
  SkillClassification,
  SkillRoleId,
} from "@/types/skill";

type SkillEntry = readonly [name: string, id: string, aliases?: readonly string[]];

interface SkillGroupInput {
  readonly category: SkillCategoryId;
  readonly classification: SkillClassification;
  readonly roles: readonly SkillRoleId[];
  readonly entries: readonly SkillEntry[];
  readonly description: string;
  readonly featuredIds?: readonly string[];
  readonly projects?: readonly string[];
  readonly experiences?: readonly string[];
}

function createGroup(group: SkillGroupInput): SkillInput[] {
  return group.entries.map(([name, id, aliases]) => ({
    id,
    name,
    category: group.category,
    classification: group.classification,
    roles: group.roles,
    aliases: aliases ?? [],
    description: group.description,
    featured: group.featuredIds?.includes(id) ?? false,
    projects: group.projects ?? [],
    experiences: group.experiences ?? [],
    evidence: [
      {
        id: `${id}-profile`,
        type: "self-reported",
        title: "Professional skills profile",
        description:
          "Recorded in the supplied professional profile, project or academic information.",
        verification: "self-reported",
        visible: true,
      },
    ],
  }));
}

const SKILL_GROUPS: readonly SkillGroupInput[] = [
  // 01 — Programming and scripting

  {
    category: "programming",
    classification: "project",
    roles: [
      "software-engineer",
      "full-stack-developer",
      "backend-engineer",
      "ai-engineer",
      "automation-engineer",
    ],
    description: "Programming technologies used in software development projects.",
    featuredIds: ["java", "python"],
    entries: [
      ["Java", "java"],
      ["Python", "python"],
    ],
  },
  {
    category: "programming",
    classification: "professional",
    roles: ["software-engineer", "full-stack-developer", "frontend-engineer"],
    description:
      "Programming and web technologies associated with professional full-stack development.",
    featuredIds: ["javascript"],
    entries: [
      ["JavaScript", "javascript", ["JS", "ECMAScript"]],
      ["PHP", "php"],
      ["HTML5", "html5", ["HTML"]],
      ["CSS3", "css3", ["CSS"]],
      ["SQL", "sql", ["Structured Query Language"]],
    ],
  },
  {
    category: "programming",
    classification: "project",
    roles: ["software-engineer", "frontend-engineer", "full-stack-developer"],
    description: "Typed JavaScript development in application and portfolio projects.",
    featuredIds: ["typescript"],
    entries: [["TypeScript", "typescript", ["TS"]]],
  },
  {
    category: "programming",
    classification: "academic-research",
    roles: ["software-engineer", "data-bi-analyst"],
    description: "Programming knowledge reported in academic and technical studies.",
    entries: [
      ["C#", "c-sharp", ["C Sharp"]],
      ["C++", "cpp", ["C Plus Plus"]],
      ["R Programming", "r-programming", ["R"]],
      ["Dart", "dart"],
    ],
  },
  {
    category: "programming",
    classification: "developing",
    roles: ["software-engineer", "backend-engineer"],
    description: "Programming language being developed through ongoing application work.",
    entries: [["Ruby", "ruby"]],
  },

  // 02 — Software engineering fundamentals

  {
    category: "software-engineering",
    classification: "professional",
    roles: [
      "software-engineer",
      "full-stack-developer",
      "quality-assurance-engineer",
      "systems-engineer",
    ],
    description:
      "Software development and engineering practices associated with professional experience.",
    featuredIds: ["software-engineering"],
    entries: [
      ["Software Engineering", "software-engineering"],
      ["Software Development", "software-development"],
      ["Software Debugging", "software-debugging"],
      ["Software Documentation", "software-documentation"],
      ["Agile Methodologies", "agile-methodologies"],
      ["System Integration", "system-integration"],
    ],
  },
  {
    category: "software-engineering",
    classification: "academic-research",
    roles: ["software-engineer", "systems-engineer"],
    description:
      "Foundational engineering concepts studied through software engineering education.",
    entries: [
      ["Object-Oriented Programming", "object-oriented-programming", ["OOP"]],
      ["Data Structures and Algorithms", "data-structures-algorithms", ["DSA"]],
      ["Software Development Life Cycle", "software-development-life-cycle", ["SDLC"]],
    ],
  },

  // 03 — Frontend development

  {
    category: "frontend",
    classification: "professional",
    roles: ["frontend-engineer", "full-stack-developer", "software-engineer"],
    description:
      "Frontend technologies and responsive application development reported in professional experience.",
    featuredIds: ["react"],
    entries: [
      ["React", "react", ["React.js", "ReactJS"]],
      ["Responsive Web Development", "responsive-web-development"],
      ["Frontend Development", "frontend-development"],
    ],
  },
  {
    category: "frontend",
    classification: "project",
    roles: ["frontend-engineer", "full-stack-developer"],
    description: "Frontend technologies used or reported in application development projects.",
    featuredIds: ["angular", "nextjs"],
    entries: [
      ["Angular", "angular"],
      ["Next.js", "nextjs", ["NextJS"]],
      ["Bootstrap", "bootstrap"],
      ["Tailwind CSS", "tailwind-css"],
    ],
  },
  {
    category: "frontend",
    classification: "developing",
    roles: ["frontend-engineer", "full-stack-developer"],
    description: "Frontend technologies being explored through the WorkSphere application.",
    projects: ["worksphere"],
    entries: [
      ["Hotwire", "hotwire"],
      ["Turbo", "turbo"],
      ["Stimulus", "stimulus"],
    ],
  },

  // 04 — Creative web development

  {
    category: "creative-web",
    classification: "project",
    roles: ["frontend-engineer", "software-engineer"],
    description: "Interactive website development associated with the personal portfolio project.",
    projects: ["professional-portfolio"],
    entries: [
      ["Three.js", "threejs", ["ThreeJS"]],
      ["WebGL", "webgl"],
      ["3D Web Development", "3d-web-development"],
      ["Interactive Web Design", "interactive-web-design"],
      ["Web Animation", "web-animation"],
      ["Motion", "motion", ["Framer Motion"]],
      ["Portfolio Development", "portfolio-development"],
      ["CSS Modules", "css-modules"],
    ],
  },

  // 05 — Backend development

  {
    category: "backend",
    classification: "project",
    roles: ["backend-engineer", "full-stack-developer", "software-engineer", "ai-engineer"],
    description:
      "Backend technologies reported in software and AI-integrated application projects.",
    featuredIds: ["spring-boot", "fastapi"],
    entries: [
      ["Spring Boot", "spring-boot", ["Java Spring Boot"]],
      ["Spring Data JPA", "spring-data-jpa"],
      ["Hibernate ORM", "hibernate", ["Hibernate"]],
      ["FastAPI", "fastapi"],
      ["Node.js", "nodejs", ["NodeJS"]],
      ["Express.js", "expressjs", ["Express"]],
      ["ASP.NET", "aspnet"],
    ],
  },
  {
    category: "backend",
    classification: "professional",
    roles: ["backend-engineer", "full-stack-developer", "software-engineer"],
    description:
      "Backend services and API development associated with professional software engineering.",
    featuredIds: ["rest-api"],
    entries: [
      ["Backend Development", "backend-development"],
      ["REST API Development", "rest-api", ["REST", "RESTful APIs"]],
    ],
  },
  {
    category: "backend",
    classification: "developing",
    roles: ["backend-engineer", "full-stack-developer"],
    description: "Backend application framework being developed through WorkSphere.",
    projects: ["worksphere"],
    entries: [["Ruby on Rails", "ruby-on-rails", ["Rails", "RoR"]]],
  },

  // 06 — Full-stack development

  {
    category: "full-stack",
    classification: "professional",
    roles: ["software-engineer", "full-stack-developer"],
    description:
      "End-to-end application development associated with professional software engineering.",
    featuredIds: ["full-stack-development"],
    entries: [
      ["Full-Stack Development", "full-stack-development"],
      ["Web Application Development", "web-application-development"],
      ["Application Maintenance", "application-maintenance"],
    ],
  },
  {
    category: "full-stack",
    classification: "developing",
    roles: ["full-stack-developer", "backend-engineer"],
    description: "Application development concepts being explored in the WorkSphere project.",
    projects: ["worksphere"],
    entries: [
      ["SaaS Development", "saas-development"],
      ["Multi-Tenant Application Development", "multi-tenant-development"],
    ],
  },

  // 07 — Software architecture

  {
    category: "architecture",
    classification: "project",
    roles: ["software-engineer", "backend-engineer", "systems-engineer"],
    description: "Architectural approaches associated with distributed application projects.",
    featuredIds: ["microservices"],
    entries: [
      ["Microservices Architecture", "microservices"],
      ["Distributed Systems", "distributed-systems"],
      ["Layered Architecture", "layered-architecture"],
    ],
  },
  {
    category: "architecture",
    classification: "academic-research",
    roles: ["systems-engineer", "software-engineer", "research-developer"],
    description:
      "Architecture and systems engineering knowledge associated with technical studies and research.",
    entries: [
      ["Software Architecture", "software-architecture"],
      ["Systems Engineering", "systems-engineering"],
      ["System Design", "system-design"],
    ],
  },

  // 08 — Databases

  {
    category: "databases",
    classification: "professional",
    roles: ["backend-engineer", "full-stack-developer", "software-engineer", "data-bi-analyst"],
    description:
      "Database development and management associated with professional application work.",
    featuredIds: ["postgresql"],
    entries: [
      ["PostgreSQL", "postgresql", ["Postgres"]],
      ["MySQL", "mysql"],
      ["Database Design", "database-design"],
      ["Database Optimization", "database-optimization"],
      ["Relational Databases", "relational-databases", ["RDBMS"]],
    ],
  },
  {
    category: "databases",
    classification: "project",
    roles: ["backend-engineer", "full-stack-developer"],
    description: "Data management technologies reported in the supplied software skills profile.",
    entries: [
      ["Microsoft SQL Server", "sql-server", ["MSSQL"]],
      ["MongoDB", "mongodb"],
      ["Redis", "redis"],
      ["Flyway", "flyway"],
    ],
  },

  // 09 — Integration

  {
    category: "integration",
    classification: "project",
    roles: ["backend-engineer", "systems-engineer", "automation-engineer"],
    description:
      "Messaging and integration technologies associated with distributed application development.",
    entries: [
      ["RabbitMQ", "rabbitmq"],
      ["gRPC", "grpc"],
      ["RESTful Architecture", "restful-architecture"],
    ],
  },
  {
    category: "integration",
    classification: "professional",
    roles: ["backend-engineer", "full-stack-developer", "systems-engineer"],
    description: "Integration of application interfaces and backend services.",
    entries: [["API Integration", "api-integration"]],
  },

  // 10 — Mobile development

  {
    category: "mobile",
    classification: "academic-research",
    roles: ["mobile-developer", "software-engineer"],
    description:
      "Mobile development knowledge reported in software engineering education and the skills catalogue.",
    entries: [
      ["Mobile Application Development", "mobile-development"],
      ["Flutter", "flutter"],
      ["Cross-Platform Development", "cross-platform-development"],
    ],
  },

  // 11 — Artificial intelligence

  {
    category: "artificial-intelligence",
    classification: "academic-research",
    roles: ["ai-engineer", "research-developer", "data-bi-analyst"],
    description: "AI concepts associated with education and independent research.",
    entries: [
      ["Artificial Intelligence", "artificial-intelligence", ["AI"]],
      ["Intelligent Systems", "intelligent-systems"],
    ],
  },
  {
    category: "artificial-intelligence",
    classification: "project",
    roles: ["ai-engineer", "backend-engineer", "software-engineer"],
    description: "Integration of AI services into application development projects.",
    projects: ["skillbridge-ai"],
    entries: [
      ["AI Service Integration", "ai-service-integration"],
      ["AI-Integrated Applications", "ai-integrated-applications"],
    ],
  },

  // 12 — Generative AI

  {
    category: "generative-ai",
    classification: "developing",
    roles: ["ai-engineer", "research-developer", "software-engineer"],
    description:
      "AI-assisted development and generative AI capabilities under continued development.",
    entries: [
      ["Generative AI", "generative-ai", ["GenAI"]],
      ["Prompt Engineering", "prompt-engineering"],
    ],
  },

  // 13 — Cloud computing

  {
    category: "cloud",
    classification: "academic-research",
    roles: ["cloud-devops-engineer", "it-operations-specialist"],
    description: "Foundational cloud knowledge associated with AWS Cloud Foundations training.",
    entries: [
      ["Cloud Computing", "cloud-computing"],
      ["Amazon Web Services", "aws", ["AWS", "AWS Fundamentals"]],
      ["Cloud Infrastructure Fundamentals", "cloud-infrastructure"],
    ],
  },
  {
    category: "cloud",
    classification: "professional",
    roles: ["cloud-devops-engineer", "full-stack-developer"],
    description:
      "Application deployment activities associated with professional development experience.",
    entries: [["Cloud Deployment", "cloud-deployment"]],
  },

  // 14 — DevOps

  {
    category: "devops",
    classification: "professional",
    roles: ["cloud-devops-engineer", "software-engineer", "it-operations-specialist"],
    description:
      "Development and deployment practices reported in software engineering and DevOps experience.",
    featuredIds: ["devops", "docker"],
    entries: [
      ["DevOps", "devops"],
      ["Docker", "docker"],
      ["CI/CD", "ci-cd", ["Continuous Integration", "Continuous Delivery"]],
      ["Linux", "linux"],
      ["Application Deployment", "application-deployment"],
    ],
  },

  // 15 — Observability

  {
    category: "observability",
    classification: "project",
    roles: ["backend-engineer", "cloud-devops-engineer", "automation-engineer"],
    description:
      "Operational logging and reliability practices associated with automation development.",
    projects: ["trello-whatsapp-automation"],
    entries: [
      ["Structured Logging", "structured-logging"],
      ["Error Handling", "error-handling"],
      ["Retry Mechanisms", "retry-mechanisms"],
    ],
  },

  // 16 — Quality assurance

  {
    category: "quality-assurance",
    classification: "project",
    roles: ["quality-assurance-engineer", "software-engineer", "automation-engineer"],
    description:
      "Testing tools and verification practices associated with software development projects.",
    entries: [
      ["Selenium WebDriver", "selenium", ["Selenium"]],
      ["Postman", "postman"],
      ["Unit Testing", "unit-testing"],
      ["Integration Testing", "integration-testing"],
      ["API Testing", "api-testing"],
      ["Test Automation", "test-automation"],
      ["Vitest", "vitest"],
      ["Playwright", "playwright"],
      ["Automated Accessibility Testing", "accessibility-testing", ["axe-core"]],
      ["Cross-Browser Testing", "cross-browser-testing"],
    ],
  },
  {
    category: "quality-assurance",
    classification: "professional",
    roles: ["quality-assurance-engineer", "software-engineer"],
    description: "Software verification associated with professional development experience.",
    entries: [
      ["Software Testing", "software-testing"],
      ["Quality Assurance", "quality-assurance", ["QA"]],
    ],
  },

  // 17 — Cybersecurity

  {
    category: "cybersecurity",
    classification: "academic-research",
    roles: ["cybersecurity-specialist", "research-developer", "systems-engineer"],
    description: "Security concepts associated with cybersecurity studies and research.",
    entries: [
      ["Cybersecurity", "cybersecurity"],
      ["Information Security", "information-security"],
      ["Application Security", "application-security"],
      ["Access Control", "access-control"],
      ["Risk Assessment", "risk-assessment"],
      ["Data Protection", "data-protection"],
      ["Security Architecture", "security-architecture"],
    ],
  },
  {
    category: "cybersecurity",
    classification: "project",
    roles: ["backend-engineer", "cybersecurity-specialist"],
    description: "Authentication technology associated with application development.",
    projects: ["skillbridge-ai"],
    entries: [["JSON Web Tokens", "jwt", ["JWT"]]],
  },

  // 18 — Cryptography

  {
    category: "cryptography",
    classification: "academic-research",
    roles: ["cybersecurity-specialist", "research-developer"],
    description:
      "Cryptographic concepts investigated through academic studies and conceptual research. No experimental validation is implied.",
    entries: [
      ["Cryptography", "cryptography"],
      ["Data Encryption", "data-encryption"],
      ["Audio Steganography", "audio-steganography"],
      ["Secure Communications", "secure-communications"],
      ["Authenticated Encryption", "authenticated-encryption"],
      ["AES-GCM", "aes-gcm", ["AES-256-GCM"]],
      ["Cryptographic Key Management", "key-management"],
      ["Decoy-Based Security", "decoy-based-security"],
      ["Information Fragmentation", "information-fragmentation"],
      ["Data Privacy", "data-privacy"],
    ],
  },

  // 19 — Business analysis

  {
    category: "business-analysis",
    classification: "academic-research",
    roles: ["business-analyst", "project-manager", "systems-engineer"],
    description:
      "Business analysis concepts associated with Business Information Systems education.",
    entries: [
      ["Business Analysis", "business-analysis", ["BA"]],
      ["Business Information Systems", "business-information-systems", ["BIS"]],
      ["Systems Analysis", "systems-analysis"],
      ["Requirements Analysis", "requirements-analysis"],
      ["Business Process Analysis", "business-process-analysis"],
    ],
  },

  // 20 — Project management

  {
    category: "project-management",
    classification: "academic-research",
    roles: ["project-manager", "business-analyst"],
    description: "Project delivery concepts associated with Technology Project Management studies.",
    entries: [
      ["Project Management", "project-management"],
      ["Technology Project Management", "technology-project-management"],
      ["Project Planning", "project-planning"],
      ["Project Risk Management", "project-risk-management"],
      ["Stakeholder Management", "stakeholder-management"],
    ],
  },

  // 21 — Automation

  {
    category: "automation",
    classification: "project",
    roles: ["automation-engineer", "backend-engineer", "business-analyst"],
    description: "Workflow automation capabilities associated with independent software projects.",
    projects: ["trello-whatsapp-automation"],
    entries: [
      ["Workflow Automation", "workflow-automation"],
      ["Python Automation", "python-automation"],
      ["Browser Automation", "browser-automation"],
      ["Trello API Integration", "trello-api"],
      ["Scheduled Workflows", "scheduled-workflows"],
    ],
  },

  // 22 — Analytics and BI

  {
    category: "data-analytics",
    classification: "academic-research",
    roles: ["data-bi-analyst", "business-analyst", "research-developer"],
    description: "Analytical concepts associated with Analytics and Business Intelligence studies.",
    entries: [
      ["Business Intelligence", "business-intelligence", ["BI"]],
      ["Data Analytics", "data-analytics"],
      ["Statistical Analysis", "statistical-analysis"],
      ["Regression Analysis", "regression-analysis"],
      ["Data Visualization", "data-visualization"],
      ["Data Cleaning", "data-cleaning"],
      ["Collaborative Network Analysis", "network-analysis", ["CNA"]],
      ["Geographic Information Systems", "gis", ["GIS"]],
    ],
  },
  {
    category: "data-analytics",
    classification: "developing",
    roles: ["data-bi-analyst", "business-analyst"],
    description: "Analytical tools being developed through academic practical work.",
    entries: [
      ["RStudio", "rstudio"],
      ["Microsoft Power BI", "power-bi"],
      ["QGIS", "qgis"],
    ],
  },

  // 23 — UI/UX

  {
    category: "ui-ux",
    classification: "project",
    roles: ["frontend-engineer", "full-stack-developer", "mobile-developer"],
    description:
      "Interface design and user experience practices associated with website development.",
    entries: [
      ["Responsive Web Design", "responsive-web-design"],
      ["User Interface Development", "ui-development"],
      ["User Experience Design", "ux-design", ["UX"]],
      ["Design Systems", "design-systems"],
      ["Web Accessibility", "web-accessibility", ["WCAG"]],
    ],
  },

  // 24 — Research

  {
    category: "research",
    classification: "academic-research",
    roles: ["research-developer", "ai-engineer", "systems-engineer", "cybersecurity-specialist"],
    description:
      "Research methods associated with undergraduate and independent conceptual research.",
    entries: [
      ["Research and Development", "research-development", ["R&D"]],
      ["Literature Reviews", "literature-reviews"],
      ["Secondary Data Research", "secondary-data-research"],
      ["Research Methodology", "research-methodology"],
      ["Conceptual Framework Development", "conceptual-frameworks"],
      ["Technology Feasibility Analysis", "feasibility-analysis"],
      ["Academic Writing", "academic-writing"],
    ],
  },

  // 25 — Emerging technologies

  {
    category: "emerging-technologies",
    classification: "academic-research",
    roles: ["research-developer", "systems-engineer", "ai-engineer"],
    description:
      "Conceptual research knowledge. These records do not claim completed hardware or validated engineering prototypes.",
    entries: [
      ["Augmented Reality", "augmented-reality", ["AR"]],
      ["Internet of Things", "internet-of-things", ["IoT"]],
      ["Wearable Technology", "wearable-technology"],
      ["Sensor Technology", "sensor-technology"],
      ["Sensor Fusion", "sensor-fusion"],
      ["Embedded Computing", "embedded-computing"],
      ["Spatial Computing", "spatial-computing"],
      ["Building Information Modeling", "bim", ["BIM"]],
      ["Smart Glasses", "smart-glasses"],
    ],
  },

  // 26 — Digital optimization

  {
    category: "digital-marketing",
    classification: "project",
    roles: ["frontend-engineer", "full-stack-developer"],
    description: "Website optimization practices associated with portfolio development.",
    entries: [
      ["Search Engine Optimization", "seo", ["SEO"]],
      ["Web Performance", "web-performance"],
      ["Technical SEO", "technical-seo"],
    ],
  },

  // 27 — IT operations

  {
    category: "it-operations",
    classification: "professional",
    roles: ["it-operations-specialist", "cloud-devops-engineer", "software-engineer"],
    description:
      "Technical troubleshooting and operational support associated with development activities.",
    entries: [
      ["Technical Troubleshooting", "technical-troubleshooting"],
      ["Application Support", "application-support"],
    ],
  },

  // 28 — Development tools

  {
    category: "development-tools",
    classification: "project",
    roles: [
      "software-engineer",
      "full-stack-developer",
      "cloud-devops-engineer",
      "quality-assurance-engineer",
    ],
    description:
      "Development tools associated with software projects and portfolio implementation.",
    featuredIds: ["git", "github"],
    entries: [
      ["Git", "git"],
      ["GitHub", "github"],
      ["Visual Studio Code", "vscode", ["VS Code"]],
      ["IntelliJ IDEA", "intellij"],
      ["Apache Maven", "maven"],
      ["npm", "npm"],
      ["ESLint", "eslint"],
      ["Prettier", "prettier"],
      ["PowerShell", "powershell"],
    ],
  },

  // 29 — Leadership

  {
    category: "leadership",
    classification: "academic-research",
    roles: ["project-manager", "business-analyst", "systems-engineer"],
    description: "Leadership and coordination associated with academic responsibilities.",
    entries: [
      ["Team Coordination", "team-coordination"],
      ["Academic Leadership", "academic-leadership"],
    ],
  },

  // 30 — Professional skills

  {
    category: "professional-skills",
    classification: "professional",
    roles: [
      "software-engineer",
      "business-analyst",
      "project-manager",
      "quality-assurance-engineer",
    ],
    description:
      "Self-reported professional competencies associated with collaborative software development.",
    entries: [
      ["Communication", "communication"],
      ["Teamwork", "teamwork"],
      ["Problem-Solving", "problem-solving"],
      ["Analytical Thinking", "analytical-thinking"],
      ["Adaptability", "adaptability"],
      ["Collaboration", "collaboration"],
    ],
  },

  // 31 — Industry knowledge

  {
    category: "industry-knowledge",
    classification: "academic-research",
    roles: ["business-analyst", "research-developer", "systems-engineer"],
    description:
      "Business and technology domain knowledge, not a claim of specialist industry expertise.",
    entries: [
      ["Enterprise Software Systems", "enterprise-software"],
      ["Digital Transformation", "digital-transformation"],
      ["Business Process Management", "business-process-management"],
    ],
  },

  // 32 — Languages

  {
    category: "languages",
    classification: "professional",
    roles: [],
    description: "Self-reported fluent written and spoken communication.",
    entries: [
      ["English", "english"],
      ["Sinhala", "sinhala"],
    ],
  },
];

// Additional skills reconciled against the supplied professional profile.
function createAdditionalProfileSkill(input: SkillInput, evidenceDescription: string): SkillInput {
  return {
    ...input,
    evidence: [
      {
        id: `${input.id}-profile`,
        type: "self-reported",
        title: "Professional skills profile",
        description: evidenceDescription,
        verification: "self-reported",
        visible: true,
      },
    ],
  };
}

const ADDITIONAL_PROFILE_SKILLS: readonly SkillInput[] = [
  createAdditionalProfileSkill(
    {
      id: "database-management",
      name: "Database Management",
      aliases: ["Database Management and Optimization"],
      category: "databases",
      classification: "professional",
      roles: ["backend-engineer", "full-stack-developer", "software-engineer"],
      description:
        "Database management associated with self-reported software engineering work and education.",
    },
    "LinkedIn profile: database management and optimization; Cyber-Intel experience and education.",
  ),
  createAdditionalProfileSkill(
    {
      id: "gitlab",
      name: "GitLab",
      category: "development-tools",
      classification: "professional",
      roles: ["software-engineer", "cloud-devops-engineer", "backend-engineer"],
      description:
        "Version control and collaboration using GitLab, as reported in professional experience.",
    },
    "LinkedIn profile: Cyber-Intel experience and C-Clarke education.",
  ),
  createAdditionalProfileSkill(
    {
      id: "cloud-security",
      name: "Cloud Security",
      category: "cloud",
      classification: "academic-research",
      roles: ["cloud-devops-engineer", "cybersecurity-specialist"],
      description: "Foundational cloud security concepts studied through cloud computing training.",
    },
    "LinkedIn profile: University of Moratuwa learning.",
  ),
  createAdditionalProfileSkill(
    {
      id: "cloud-native-architecture",
      name: "Cloud-Native Architecture",
      category: "architecture",
      classification: "academic-research",
      roles: ["cloud-devops-engineer", "systems-engineer", "backend-engineer"],
      description: "Foundational cloud-native design concepts from cloud computing learning.",
    },
    "LinkedIn profile: University of Moratuwa learning.",
  ),
  createAdditionalProfileSkill(
    {
      id: "technology-management",
      name: "Technology Management",
      category: "project-management",
      classification: "academic-research",
      roles: ["project-manager", "business-analyst", "systems-engineer"],
      description:
        "Technology planning, coordination and management knowledge from academic study.",
    },
    "Self-reported profile and Technology Project Management studies.",
  ),
  createAdditionalProfileSkill(
    {
      id: "team-leadership",
      name: "Team Leadership",
      category: "leadership",
      classification: "academic-research",
      roles: ["project-manager", "business-analyst", "software-engineer"],
      description: "Team coordination and leadership associated with academic responsibilities.",
    },
    "Self-reported profile and batch representation.",
  ),
  createAdditionalProfileSkill(
    {
      id: "sqlite",
      name: "SQLite",
      category: "databases",
      classification: "academic-research",
      roles: ["backend-engineer", "full-stack-developer", "mobile-developer"],
      description: "Foundational SQLite database creation and use with Node.js through training.",
    },
    "LinkedIn profile: Creating a Local SQLite Database with Node.js.",
  ),
  createAdditionalProfileSkill(
    {
      id: "aspnet-mvc",
      name: "ASP.NET MVC",
      aliases: ["ASP NET MVC"],
      category: "backend",
      classification: "project",
      roles: ["software-engineer", "backend-engineer", "full-stack-developer"],
      description: "Self-reported project exposure to ASP.NET MVC application development.",
    },
    "Listed in the LinkedIn project skills; project technology association is self-reported.",
  ),
  createAdditionalProfileSkill(
    {
      id: "aws-lambda",
      name: "AWS Lambda",
      aliases: ["Amazon Lambda"],
      category: "cloud",
      classification: "academic-research",
      roles: ["cloud-devops-engineer", "backend-engineer"],
      description:
        "Foundational serverless computing knowledge from AWS Cloud Foundations learning.",
    },
    "LinkedIn profile: AWS Academy Cloud Foundations training badge.",
  ),
  createAdditionalProfileSkill(
    {
      id: "large-language-models",
      name: "Large Language Models",
      aliases: ["LLM", "LLMs", "Large Language Models (LLM)"],
      category: "generative-ai",
      classification: "academic-research",
      roles: ["ai-engineer", "software-engineer", "research-developer"],
      description: "Introductory knowledge of large language models from generative AI training.",
    },
    "LinkedIn profile: Generative AI and Large Language Models for Beginners.",
  ),
  createAdditionalProfileSkill(
    {
      id: "java-swing",
      name: "Java Swing",
      category: "full-stack",
      classification: "project",
      roles: ["software-engineer", "full-stack-developer"],
      description:
        "Java desktop user interface development through a self-reported to-do application project.",
    },
    "LinkedIn profile: Java Swing To-Do App.",
  ),
  createAdditionalProfileSkill(
    {
      id: "laravel",
      name: "Laravel",
      category: "backend",
      classification: "developing",
      roles: ["software-engineer", "backend-engineer", "full-stack-developer"],
      description: "Currently developing skills in the Laravel PHP web application framework.",
    },
    "User-supplied technology list; classified as developing until practical evidence is confirmed.",
  ),
];

export const PROFESSIONAL_SKILLS: readonly ProfessionalSkill[] = createSkillCatalogue([
  ...SKILL_GROUPS.flatMap(createGroup),
  ...ADDITIONAL_PROFILE_SKILLS,
]);
