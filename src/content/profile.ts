import { SITE_CONFIG } from "@/config/site.config";

export const PROFILE_CONTENT = {
  identity: {
    name: SITE_CONFIG.identity.name,

    initials: SITE_CONFIG.identity.initials,

    profileImage: SITE_CONFIG.identity.profileImage,

    professionalTitle: SITE_CONFIG.identity.professionalTitle,

    brandName: SITE_CONFIG.identity.brandName,

    specialisation: "Full-Stack Development & Backend Engineering",

    location: SITE_CONFIG.identity.location,
  },

  hero: {
    eyebrow: "Software Engineering · Research · Innovation",

    greeting: "Hello, I'm",

    introduction:
      "Building reliable, scalable and intelligent digital solutions through software engineering, modern technologies and research.",

    supportingStatement:
      "Combining full-stack development, backend architecture, cloud technologies and business information systems to solve practical technology challenges.",
  },

  availability: SITE_CONFIG.availability,

  coreTechnologies: [
    "Java",
    "Spring Boot",
    "Python",
    "FastAPI",
    "React",
    "Angular",
    "Microservices",
    "Cloud & DevOps",
  ],

  engineeringDomains: [
    {
      id: "software-engineering",

      label: "Software Engineering",

      shortLabel: "CODE",

      description: "Maintainable applications and scalable software architecture.",
    },

    {
      id: "backend-systems",

      label: "Backend Systems",

      shortLabel: "API",

      description: "REST APIs, databases, microservices and system integration.",
    },

    {
      id: "cloud-devops",

      label: "Cloud & DevOps",

      shortLabel: "CLOUD",

      description: "Deployment automation, containerisation and reliable infrastructure.",
    },

    {
      id: "research-innovation",

      label: "Research & Innovation",

      shortLabel: "R&D",

      description: "Exploring intelligent systems, emerging technologies and applied research.",
    },
  ],

  social: {
    github: SITE_CONFIG.social.github,

    linkedin: SITE_CONFIG.social.linkedin,
    researchgate: SITE_CONFIG.social.researchgate,
  },
} as const;

export type ProfessionalProfile = typeof PROFILE_CONTENT;

export type EngineeringDomain = ProfessionalProfile["engineeringDomains"][number];
