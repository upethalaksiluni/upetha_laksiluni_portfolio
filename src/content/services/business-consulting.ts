import type { ServiceRecord } from "./types";

export const business_consulting = [
  {
    slug: "business-analysis",
    title: "Business Analysis & Requirements Engineering",
    category: "business-consulting",
    icon: "planning",
    summary:
      "Translate business needs into structured, understandable and traceable software requirements.",
    overview:
      "Business analysis support focused on understanding organisational problems, identifying stakeholder requirements and documenting practical software solutions before development begins.",
    capabilities: [
      "Business requirements analysis",
      "Stakeholder requirement identification",
      "Functional requirements",
      "Non-functional requirements",
      "Software Requirements Specifications",
      "User stories",
      "Acceptance criteria",
      "Requirements prioritisation",
      "Requirements Traceability Matrices",
      "Business process analysis",
      "Gap analysis",
    ],
    deliverables: [
      "Requirements specification",
      "Prioritised user stories and acceptance criteria",
      "Process models and traceability notes",
    ],
    technologies: ["UML", "BPMN", "Use Cases", "MoSCoW", "Agile", "Jira", "Trello", "Draw.io"],
    audience:
      "Startups, small businesses, software development projects and organisations planning digital solutions.",
    positioning: "Academic and applied knowledge",
    projects: [
      {
        slug: "worksphere",
        title: "WorkSphere",
        context: "Related business application planning; see the project’s documented status.",
      },
    ],
    limitations: [
      "Academic and applied capability; stakeholder decisions and requirements remain subject to confirmation.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can requirements be documented before development?",
        answer:
          "Yes, stakeholder needs, acceptance criteria and constraints can be clarified before implementation.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "business-analysis",
    galleryIds: ["digital-workshop"],
  },
  {
    slug: "software-architecture-planning",
    title: "Software Architecture & Solution Planning",
    category: "business-consulting",
    icon: "planning",
    summary:
      "Plan structured software solutions, application architectures and technology implementation strategies.",
    overview:
      "Technical planning services supporting the early stages of software development through architectural evaluation, technology selection, system modelling and implementation planning.",
    capabilities: [
      "High-level software architecture",
      "System architecture diagrams",
      "Technology stack evaluation",
      "Database architecture planning",
      "API architecture planning",
      "Component architecture",
      "UML diagrams",
      "Data flow diagrams",
      "Integration architecture",
      "Technical feasibility assessment",
      "Software development roadmaps",
    ],
    deliverables: [
      "High-level architecture diagrams",
      "Technology comparison and decision notes",
      "Implementation roadmap",
    ],
    technologies: [
      "UML",
      "Mermaid",
      "Draw.io",
      "PlantUML",
      "architectural decision records",
      "system modelling",
    ],
    audience: "Entrepreneurs, startups, developers and teams planning new software products.",
    positioning: "Academic and applied knowledge",
    projects: [
      {
        slug: "worksphere",
        title: "WorkSphere",
        context: "Related business application planning; see the project’s documented status.",
      },
    ],
    limitations: [
      "Proposed architectures require validation; planning does not imply completed implementation or certified design.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can you evaluate technology options?",
        answer:
          "Yes, by comparing requirements, constraints, maintainability and feasible alternatives.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "solution-architecture",
    galleryIds: ["software-workspace", "api-architecture"],
  },
  {
    slug: "technology-project-management",
    title: "Technology Project Management Support",
    category: "business-consulting",
    icon: "planning",
    summary:
      "Support structured technology project planning, coordination, documentation and progress tracking.",
    overview:
      "Project management support combining software engineering knowledge with academic and practical understanding of technology project planning, requirements coordination and quality management.",
    capabilities: [
      "Project scope definition",
      "Work Breakdown Structures",
      "Project schedules",
      "Gantt charts",
      "Milestone planning",
      "Risk registers",
      "Issue tracking",
      "Resource planning",
      "Agile workflow support",
      "Project progress reporting",
      "Technical activity coordination",
      "Project documentation",
    ],
    deliverables: [
      "Scope and work breakdown structure",
      "Milestone schedule and risk register",
      "Progress tracking templates",
    ],
    technologies: ["Agile", "Scrum", "Kanban", "Jira", "Trello", "Microsoft Project", "Excel"],
    audience: "Small development teams, startups, academic projects and technology initiatives.",
    positioning: "Academic and applied knowledge",
    projects: [
      {
        slug: "worksphere",
        title: "WorkSphere",
        context: "Related business application planning; see the project’s documented status.",
      },
    ],
    limitations: [
      "Project management support is based on academic and applied knowledge; contractual project accountability is not implied.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can you prepare an initial project plan?",
        answer:
          "Yes, with an agreed scope, assumptions, schedule constraints and available resources.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "project-planning",
    galleryIds: ["digital-workshop"],
  },
  {
    slug: "digital-transformation-consulting",
    title: "Digital Transformation & IT Consulting",
    category: "business-consulting",
    icon: "planning",
    summary:
      "Help individuals and small businesses identify practical opportunities to improve operations through technology.",
    overview:
      "Technology advisory support focused on understanding existing business processes, identifying operational challenges and evaluating affordable digital solutions.",
    capabilities: [
      "Existing system assessment",
      "Digital process improvement",
      "Technology needs analysis",
      "Software solution evaluation",
      "Business automation opportunities",
      "Preliminary digital transformation roadmaps",
      "IT infrastructure requirements analysis",
      "Software adoption planning",
      "Basic cybersecurity awareness",
      "Technology feasibility assessment",
      "Technical documentation",
    ],
    deliverables: [
      "Current-state assessment",
      "Prioritised improvement opportunities",
      "Preliminary digital adoption roadmap",
    ],
    technologies: [
      "Process modelling",
      "Requirements analysis",
      "Technology evaluation",
      "Documentation",
    ],
    audience:
      "Small businesses, entrepreneurs, educational organisations and individuals exploring digital transformation.",
    positioning: "Academic and applied knowledge",
    projects: [],
    limitations: [
      "Advisory and implementation support within agreed technical capability; not regulated or certified professional consultancy.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can a small business start with a limited budget?",
        answer:
          "Yes, options can be compared and staged according to needs and available resources.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "digital-workshop",
    galleryIds: ["business-analysis", "project-planning"],
  },
] satisfies readonly ServiceRecord[];
