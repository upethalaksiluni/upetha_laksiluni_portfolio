import type { ServiceCategory } from "./types";

export const SERVICE_CATEGORIES = [
  {
    id: "software-engineering",
    title: "Software & Application Engineering",
    shortTitle: "Software engineering",
    description:
      "Designing and developing reliable, maintainable and user-focused software solutions.",
    icon: "server",
    cover: "software-workspace",
  },
  {
    id: "ai-data",
    title: "AI, Data & Business Intelligence",
    shortTitle: "AI & data",
    description:
      "Transforming data and intelligent technologies into practical application capabilities and meaningful insights.",
    icon: "ai",
    cover: "ai-business-integration",
  },
  {
    id: "cloud-quality",
    title: "Cloud, DevOps & Software Quality",
    shortTitle: "Cloud & quality",
    description:
      "Supporting reliable software development, deployment and technical quality through structured engineering practices.",
    icon: "quality",
    cover: "cloud-deployment",
  },
  {
    id: "business-consulting",
    title: "Business Analysis & Technical Consulting",
    shortTitle: "Business & consulting",
    description: "Connecting business requirements with practical technology solutions.",
    icon: "planning",
    cover: "business-analysis",
  },
  {
    id: "research-innovation",
    title: "Research & Technology Innovation",
    shortTitle: "Research",
    description:
      "Exploring emerging technologies through evidence-based investigation, conceptual design and experimental development.",
    icon: "research",
    cover: "research-workspace",
  },
  {
    id: "education-training",
    title: "ICT Education & Technical Training",
    shortTitle: "ICT education",
    description:
      "Building digital knowledge, programming skills and technical confidence through structured, practical learning.",
    icon: "education",
    cover: "ict-learning-lab",
  },
] as const satisfies readonly ServiceCategory[];
