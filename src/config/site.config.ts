import { CONTACT_CONFIG } from "@/config/contact.config";
import { PUBLIC_RELEASE_APPROVED } from "./release.config";

export const SITE_CONFIG = {
  identity: {
    name: "Upetha Laksiluni",

    initials: "UL",

    profileImage: "/images/profile/upetha.png",

    professionalTitle: "Software Engineer",

    brandName: "Engineering Intelligence",

    description:
      "Professional portfolio featuring software engineering, full-stack development, backend systems, research and technology innovation.",

    location: {
      city: "Colombo",
      country: "Sri Lanka",
    },
  },

  availability: {
    isOpenToOpportunities: true,

    label: "Open to opportunities",

    workModes: ["Local", "Remote"],
  },

  social: {
    github: CONTACT_CONFIG.github,
    linkedin: CONTACT_CONFIG.linkedin,
    researchgate: CONTACT_CONFIG.researchgate,
  },

  application: {
    name: "Upetha Laksiluni Portfolio",

    version: "0.1.0",

    language: "en",

    isPublicRelease: PUBLIC_RELEASE_APPROVED,
  },

  metadata: {
    defaultTitle: "Upetha Laksiluni | Software Engineer",

    titleTemplate: "%s | Upetha Laksiluni",

    keywords: [
      "Upetha Laksiluni",
      "Software Engineer",
      "Full-Stack Development",
      "Backend Engineering",
      "Software Engineering",
      "Technology Research",
      "Sri Lanka",
    ],
  },
} as const;

export type SiteConfig = typeof SITE_CONFIG;
