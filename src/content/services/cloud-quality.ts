import type { ServiceRecord } from "./types";

export const cloud_quality = [
  {
    slug: "cloud-deployment",
    title: "Cloud & Deployment Support",
    category: "cloud-quality",
    icon: "server",
    summary:
      "Support application deployment, cloud configuration and development environment preparation.",
    overview:
      "Practical deployment assistance for web applications and backend services, with consideration for hosting requirements, application configuration, operational costs and maintainability.",
    capabilities: [
      "Application deployment preparation",
      "Cloud hosting configuration",
      "Development and production environment setup",
      "Docker containerisation",
      "Environment variable configuration",
      "Basic Linux server configuration",
      "Database deployment assistance",
      "Deployment troubleshooting",
      "Hosting platform evaluation",
      "Deployment documentation",
    ],
    deliverables: [
      "Deployment configuration",
      "Environment setup instructions",
      "Deployment verification and handover",
    ],
    technologies: ["Docker", "Linux", "GitHub", "AWS", "Vercel", "cloud hosting platforms"],
    audience: "Developers, startups and small businesses preparing software for deployment.",
    positioning: "Project-based technical support",
    projects: [
      {
        slug: "professional-portfolio",
        title: "Professional Portfolio",
        context: "Related frontend, testing, build and deployment workflows.",
      },
    ],
    limitations: [
      "Infrastructure fees, ongoing operations and uptime guarantees are separate.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Is hosting included?",
        answer: "Hosting platforms and any actual charges are discussed before deployment.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "cloud-deployment",
    galleryIds: ["system-monitoring", "devops-cycle"],
  },
  {
    slug: "devops-automation",
    title: "DevOps & Development Workflow Automation",
    category: "cloud-quality",
    icon: "integration",
    summary:
      "Improve development workflows through automation, version control and repeatable validation processes.",
    overview:
      "Development process support focused on reducing repetitive technical activities and improving consistency across software development, validation and deployment workflows.",
    capabilities: [
      "Git repository configuration",
      "GitHub workflow management",
      "CI/CD pipeline preparation",
      "Build automation",
      "Automated validation scripts",
      "PowerShell scripting",
      "Dependency management",
      "Development environment configuration",
      "Technical report automation",
      "Version control workflow improvement",
    ],
    deliverables: [
      "Workflow configuration",
      "Validation scripts",
      "Repository and pipeline documentation",
    ],
    technologies: [
      "Git",
      "GitHub",
      "GitHub Actions",
      "Docker",
      "PowerShell",
      "Linux",
      "Bash",
      "npm",
    ],
    audience:
      "Individual developers, small development teams and software projects requiring structured workflows.",
    positioning: "Project-based technical support",
    projects: [
      {
        slug: "professional-portfolio",
        title: "Professional Portfolio",
        context: "Related frontend, testing, build and deployment workflows.",
      },
    ],
    limitations: [
      "Production access and external service costs require approval; no continuous operational SLA is implied.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can existing workflows be improved?",
        answer:
          "Yes, after reviewing their constraints, build steps and available automation interfaces.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "devops-cycle",
    galleryIds: ["cloud-deployment", "system-monitoring"],
  },
  {
    slug: "software-quality-assurance",
    title: "Software Quality Assurance & Testing",
    category: "cloud-quality",
    icon: "quality",
    summary:
      "Identify software defects and improve application reliability through systematic testing and validation.",
    overview:
      "Software testing services focused on validating application functionality, identifying defects, checking regression behaviour and documenting software quality issues.",
    capabilities: [
      "Manual functional testing",
      "Test case development",
      "Regression testing",
      "API testing",
      "Unit testing",
      "Component testing",
      "Browser automation testing",
      "Responsive design testing",
      "Automated accessibility checks",
      "Defect reporting",
      "Test execution documentation",
    ],
    deliverables: ["Test cases and execution results", "Defect report", "Agreed regression checks"],
    technologies: [
      "Playwright",
      "Vitest",
      "Postman",
      "React Testing Library",
      "Axe",
      "ESLint",
      "TypeScript",
    ],
    audience:
      "Software teams, startups, web application owners and projects preparing for release.",
    positioning: "Project-based technical support",
    projects: [
      {
        slug: "professional-portfolio",
        title: "Professional Portfolio",
        context: "Related frontend, testing, build and deployment workflows.",
      },
    ],
    limitations: [
      "Testing is scoped to agreed requirements and does not constitute security or accessibility certification.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can testing be performed before a release?",
        answer: "Yes, an agreed test scope and suitable test environment are needed.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "software-testing",
    galleryIds: ["devops-cycle"],
  },
  {
    slug: "software-maintenance",
    title: "Software Maintenance & Technical Troubleshooting",
    category: "cloud-quality",
    icon: "quality",
    summary:
      "Investigate technical problems, resolve software defects and improve existing application functionality.",
    overview:
      "Technical troubleshooting and maintenance services covering existing application issues, development environment problems, dependency conflicts and maintainability improvements.",
    capabilities: [
      "Software debugging",
      "Root-cause analysis",
      "Dependency compatibility investigation",
      "Application error resolution",
      "API troubleshooting",
      "Database connectivity troubleshooting",
      "Code refactoring",
      "Build error resolution",
      "Application configuration support",
      "Performance issue investigation",
      "Technical maintenance documentation",
    ],
    deliverables: [
      "Reproduction and investigation notes",
      "Agreed source or configuration fixes",
      "Relevant regression evidence",
    ],
    technologies: [
      "Java",
      "JavaScript",
      "TypeScript",
      "Python",
      "React",
      "Next.js",
      "Spring Boot",
      "Git",
      "PowerShell",
      "SQL",
    ],
    audience:
      "Developers, students, small businesses and owners of existing software applications.",
    positioning: "Project-based technical support",
    projects: [
      {
        slug: "professional-portfolio",
        title: "Professional Portfolio",
        context: "Related frontend, testing, build and deployment workflows.",
      },
    ],
    limitations: [
      "Resolution and timelines depend on reproduction, authorised access and the existing codebase.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can you investigate build failures?",
        answer:
          "Yes, with the relevant error output, environment details and authorised source access.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "system-monitoring",
    galleryIds: ["software-testing"],
  },
] satisfies readonly ServiceRecord[];
