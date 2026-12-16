import type { ProjectImage } from "@/types/project";

export const PROJECT_COVERS: Readonly<Record<string, ProjectImage | undefined>> = {
  "skillbridge-ai": {
    id: "skillbridge-ai-cover",
    src: "/images/projects/skillbridge-ai/cover.jpg",
    alt: "SkillBridge AI project cover illustration",
    width: 1920,
    height: 1080,
    caption: "Project cover artwork, not implementation evidence.",
  },
  worksphere: {
    id: "worksphere-cover",
    src: "/images/projects/worksphere/cover.jpg",
    alt: "WorkSphere project cover illustration",
    width: 3200,
    height: 2400,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "trello-whatsapp-automation": {
    id: "trello-whatsapp-automation-cover",
    src: "/images/projects/trello-whatsapp-automation/cover.jpg",
    alt: "Trello-WhatsApp Automation project cover illustration",
    width: 1024,
    height: 1024,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "professional-portfolio": {
    id: "professional-portfolio-cover",
    src: "/images/projects/professional-portfolio/cover.jpg",
    alt: "Professional Portfolio Platform project cover illustration",
    width: 1024,
    height: 1024,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "ai-chat": {
    id: "ai-chat-cover",
    src: "/images/projects/ai-chat/cover.jpg",
    alt: "AI Chat Application project cover illustration",
    width: 1147,
    height: 860,
    caption: "Project cover artwork, not implementation evidence.",
  },
  chatbox: {
    id: "chatbox-cover",
    src: "/images/projects/chatbox/cover.jpg",
    alt: "ChatBox project cover illustration",
    width: 1600,
    height: 1200,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "gallery-cafe": {
    id: "gallery-cafe-cover",
    src: "/images/projects/gallery-cafe/cover.jpg",
    alt: "The Gallery Cafe Website project cover illustration",
    width: 680,
    height: 409,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "sulochana-salon-website": {
    id: "sulochana-salon-website-cover",
    src: "/images/projects/sulochana-salon-website/cover.jpg",
    alt: "Sulochana Salon Website project cover illustration",
    width: 1920,
    height: 1080,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "sulochana-salon-mobile": {
    id: "sulochana-salon-mobile-cover",
    src: "/images/projects/sulochana-salon-mobile/cover.jpg",
    alt: "Sulochana Salon Mobile Application project cover illustration",
    width: 1600,
    height: 1200,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "java-swing-todo": {
    id: "java-swing-todo-cover",
    src: "/images/projects/java-swing-todo/cover.jpg",
    alt: "Java Swing To-Do Application project cover illustration",
    width: 1219,
    height: 720,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "bank-account-simulation": {
    id: "bank-account-simulation-cover",
    src: "/images/projects/bank-account-simulation/cover.jpg",
    alt: "Bank Account Simulation System project cover illustration",
    width: 1609,
    height: 1029,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "eco-tour": {
    id: "eco-tour-cover",
    src: "/images/projects/eco-tour/cover.jpg",
    alt: "Eco Tour project cover illustration",
    width: 680,
    height: 409,
    caption: "Project cover artwork, not implementation evidence.",
  },
  techfix: {
    id: "techfix-cover",
    src: "/images/projects/techfix/cover.jpg",
    alt: "TechFix project cover illustration",
    width: 1365,
    height: 679,
    caption: "Project cover artwork, not implementation evidence.",
  },
  "github-profile-optimization": {
    id: "github-profile-optimization-cover",
    src: "/images/projects/github-profile-optimization/cover.jpg",
    alt: "GitHub Profile Optimisation project cover illustration",
    width: 2048,
    height: 1312,
    caption: "Project cover artwork, not implementation evidence.",
  },
};

export function getProjectCover(projectId: string): ProjectImage | undefined {
  return Object.prototype.hasOwnProperty.call(PROJECT_COVERS, projectId)
    ? PROJECT_COVERS[projectId]
    : undefined;
}
