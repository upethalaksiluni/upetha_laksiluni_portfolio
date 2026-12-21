import { SITE_CONFIG } from "@/config/site.config";
import { getPublishedContributions } from "@/content/contributions";
import { buildPageMetadata, type PageSeo } from "./metadata";

const pages = {
  "/": {
    path: "/",
    title: SITE_CONFIG.metadata.defaultTitle,
    description: SITE_CONFIG.identity.description,
    absoluteTitle: true,
    image: {
      src: "/images/profile/upetha.png",
      alt: "Professional portrait of Upetha Laksiluni",
      width: 800,
      height: 1280,
    },
  },
  "/about": {
    path: "/about",
    title: "About",
    description:
      "Learn about Upetha Laksiluni's professional background, software engineering capabilities, academic development, research interests and engineering approach.",
    image: {
      src: "/images/profile/upetha.png",
      alt: "Professional portrait of Upetha Laksiluni",
      width: 800,
      height: 1280,
    },
  },
  "/experience": {
    path: "/experience",
    title: "Professional Experience",
    description:
      "Explore Upetha Laksiluni's professional software engineering experience, career progression, full-stack development and technical capabilities.",
    image: {
      src: "/images/experience/experience_page1.png",
      alt: "Illustrative software engineering workspace",
      width: 1774,
      height: 887,
    },
  },
  "/skills": {
    path: "/skills",
    title: "Skills & Expertise",
    description:
      "Explore Upetha Laksiluni's software engineering, full-stack development, backend systems, cloud, research and professional skills.",
    image: {
      src: "/images/skill/skill_page1.jpg",
      alt: "Illustration of continuing technical development",
      width: 1280,
      height: 720,
    },
  },
  "/projects": {
    path: "/projects",
    title: "Projects",
    description:
      "Explore Upetha Laksiluni's software engineering projects, full-stack applications, intelligent systems and technical development work.",
  },
  "/contributions": {
    path: "/contributions",
    title: "Professional Contributions",
    description:
      "Explore Upetha Laksiluni's professional engineering contributions, software development approach and confidentiality-aware technology portfolio.",
  },
  "/research": {
    path: "/research",
    title: "Research & Innovation",
    description:
      "Explore Upetha Laksiluni's academic and independent technology research, conceptual frameworks and multidisciplinary research interests.",
    image: {
      src: "/images/research/research_page1.png",
      alt: "Illustration of a technology research workspace",
      width: 1774,
      height: 887,
    },
  },
  "/education": {
    path: "/education",
    title: "Education",
    description:
      "Explore Upetha Laksiluni's academic qualifications, computing studies and ongoing education in Business Information Systems.",
    image: {
      src: "/images/education/education_page1.png",
      alt: "Illustration of a computing education workspace",
      width: 1774,
      height: 887,
    },
  },
  "/credentials": {
    path: "/credentials",
    title: "Credentials",
    description:
      "Explore Upetha Laksiluni's academic qualifications, AWS Academy professional training and continuing technical learning.",
  },
  "/leadership": {
    path: "/leadership",
    title: "Leadership and Activities",
    description:
      "Explore Upetha Laksiluni's academic leadership, student coordination, BIS Batch 25 representation and student society participation.",
  },
  "/github": {
    path: "/github",
    title: "GitHub & Engineering Activity",
    description:
      "Explore Upetha Laksiluni's public GitHub repositories, software projects, programming languages and engineering activity.",
    image: {
      src: "/images/github/github-workspace.jpg",
      alt: "Illustrative software development workspace",
      width: 1672,
      height: 941,
    },
  },
  "/services": {
    path: "/services",
    title: "Professional Services",
    description:
      "Explore software engineering, AI and data, cloud and quality, business analysis, research and ICT education services by Upetha Laksiluni.",
    image: {
      src: "/images/services/optimized/api-architecture.jpg",
      alt: "Illustrative API and software architecture",
      width: 1200,
      height: 630,
    },
  },
  "/resume": {
    path: "/resume",
    title: "Resume & CVs",
    description: "Download Upetha Laksiluni's general CV and available role-specific resumes.",
    image: {
      src: "/images/resume/resume_image1.png",
      alt: "Illustration of professional resume preparation",
      width: 1672,
      height: 941,
    },
  },
  "/privacy": {
    path: "/privacy",
    title: "Privacy",
    description:
      "How this portfolio uses browser preferences, contact links and public information.",
    eligible: false,
  },
} as const satisfies Readonly<Record<string, PageSeo>>;

export type StaticPagePath = keyof typeof pages;

function resolveStaticPage(path: StaticPagePath): PageSeo {
  const page = pages[path];
  return path === "/contributions"
    ? { ...page, eligible: getPublishedContributions().length > 0 }
    : page;
}

export function staticPageMetadata(path: StaticPagePath) {
  return buildPageMetadata(resolveStaticPage(path));
}

export function getStaticSeoRoutes() {
  return (Object.keys(pages) as StaticPagePath[]).map((path) => ({
    path,
    eligible: resolveStaticPage(path).eligible !== false,
  }));
}
