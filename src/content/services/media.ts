import type { ServiceImage } from "./types";

export const SERVICE_MEDIA = {
  "software-workspace": {
    src: "/images/services/optimized/software-workspace.jpg",
    alt: "Software development workspace with a frontend, API and database diagram.",
    width: 1440,
    height: 960,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "database-architecture": {
    src: "/images/services/optimized/database-architecture.jpg",
    alt: "Conceptual diagram of relational and non-relational data architecture.",
    width: 750,
    height: 410,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "api-architecture": {
    src: "/images/services/optimized/api-architecture.jpg",
    alt: "Illustrative API gateway and service architecture on a desktop monitor.",
    width: 1200,
    height: 630,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "integration-workspace": {
    src: "/images/services/optimized/integration-workspace.jpg",
    alt: "Developer workspace displaying code, cloud infrastructure and connected APIs.",
    width: 1280,
    height: 720,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "ai-business-integration": {
    src: "/images/services/optimized/ai-business-integration.jpg",
    alt: "Conceptual AI integration connecting CRM and ERP dashboards.",
    width: 1200,
    height: 675,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "analytics-dashboard": {
    src: "/images/services/optimized/analytics-dashboard.jpg",
    alt: "Analyst reviewing charts and performance dashboards.",
    width: 1440,
    height: 960,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "statistical-modelling": {
    src: "/images/services/optimized/statistical-modelling.jpg",
    alt: "Illustrative statistical programming interface with Python and R symbols.",
    width: 1000,
    height: 1000,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "spatial-dashboard": {
    src: "/images/services/optimized/spatial-dashboard.jpg",
    alt: "Analyst viewing data dashboards, including a world map.",
    width: 1024,
    height: 1024,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "cloud-deployment": {
    src: "/images/services/optimized/cloud-deployment.jpg",
    alt: "Conceptual software release conveyor leading to cloud infrastructure.",
    width: 1280,
    height: 720,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "software-testing": {
    src: "/images/services/optimized/software-testing.jpg",
    alt: "Developer reviewing test results and validation checks.",
    width: 1200,
    height: 900,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "system-monitoring": {
    src: "/images/services/optimized/system-monitoring.jpg",
    alt: "Conceptual Linux command console and system monitoring dashboard.",
    width: 1024,
    height: 1024,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "devops-cycle": {
    src: "/images/services/optimized/devops-cycle.jpg",
    alt: "Illustration of a code, build, deploy and monitor workflow.",
    width: 1440,
    height: 960,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "business-analysis": {
    src: "/images/services/optimized/business-analysis.jpg",
    alt: "Illustrative team discussion of business processes and requirements.",
    width: 1279,
    height: 720,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "solution-architecture": {
    src: "/images/services/optimized/solution-architecture.jpg",
    alt: "Illustrative software architecture planning session at a whiteboard.",
    width: 1376,
    height: 768,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "project-planning": {
    src: "/images/services/optimized/project-planning.jpg",
    alt: "Illustrative project planning discussion with a roadmap and task board.",
    width: 640,
    height: 427,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "digital-workshop": {
    src: "/images/services/optimized/digital-workshop.jpg",
    alt: "Illustrative collaborative process improvement workshop.",
    width: 1024,
    height: 768,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "spatial-prototype": {
    src: "/images/services/optimized/spatial-prototype.jpg",
    alt: "Illustrative augmented-reality concept discussion around a building model.",
    width: 1440,
    height: 1080,
    caption:
      "Research context illustration; not a validated engineering design or an offered structural or mechanical engineering service.",
  },
  "research-workspace": {
    src: "/images/services/optimized/research-workspace.jpg",
    alt: "Illustrative researcher reviewing technical literature and charts.",
    width: 1100,
    height: 1100,
    caption: "Illustration only; not a completed client project or actual class.",
  },
  "simulation-research": {
    src: "/images/services/optimized/simulation-research.jpg",
    alt: "Conceptual mechanical simulation visualisations on monitors.",
    width: 1200,
    height: 675,
    caption:
      "Research context illustration; not a validated engineering design or an offered structural or mechanical engineering service.",
  },
  "augmented-reality-concept": {
    src: "/images/services/optimized/augmented-reality-concept.jpg",
    alt: "Illustrative augmented-reality interface displaying a building model.",
    width: 1440,
    height: 810,
    caption:
      "Research context illustration; not a validated engineering design or an offered structural or mechanical engineering service.",
  },
  "experimental-visualisation": {
    src: "/images/services/optimized/experimental-visualisation.jpg",
    alt: "Illustrative engineering research workspace with simulation visualisations.",
    width: 1408,
    height: 768,
    caption:
      "Research context illustration; not a validated engineering design or an offered structural or mechanical engineering service.",
  },
  "online-learning-reference": {
    src: "/images/services/optimized/online-learning-reference.jpg",
    alt: "Third-party Techmentry promotional image depicting an online programming lesson.",
    width: 1440,
    height: 1066,
    caption:
      "Third-party branded reference (Techmentry), for illustration only. Not my own class, service provider, partner or endorsement.",
  },
  "ict-learning-lab": {
    src: "/images/services/optimized/ict-learning-lab.jpg",
    alt: "Illustrative technical learning environment with students working at computers.",
    width: 1400,
    height: 763,
    caption: "Illustration only; not a completed client project or actual class.",
  },
} as const satisfies Readonly<Record<string, ServiceImage>>;

export type ServiceMediaId = keyof typeof SERVICE_MEDIA;
