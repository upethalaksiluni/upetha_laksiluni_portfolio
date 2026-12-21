import { CONTACT_CONFIG } from "@/config/contact.config";
import { SERVICE_CATEGORIES } from "./categories";
import { SERVICE_MEDIA } from "./media";
import { software_engineering } from "./software-engineering";
import { ai_data } from "./ai-data";
import { cloud_quality } from "./cloud-quality";
import { business_consulting } from "./business-consulting";
import { research_innovation } from "./research-innovation";
import { education_training } from "./education-training";
import type { ProfessionalService, ServiceCategoryId, ServiceRecord } from "./types";

export type {
  ServiceImage,
  ServiceProject,
  ServiceFAQ,
  ServiceIcon,
  ProfessionalService,
} from "./types";
export { SERVICE_CATEGORIES };

const records: readonly ServiceRecord[] = [
  ...software_engineering,
  ...ai_data,
  ...cloud_quality,
  ...business_consulting,
  ...research_innovation,
  ...education_training,
];

export const SERVICES: readonly ProfessionalService[] = records.map(
  ({ coverId, galleryIds, ...record }) => ({
    ...record,
    cover: SERVICE_MEDIA[coverId],
    gallery: galleryIds.filter((id) => id !== coverId).map((id) => SERVICE_MEDIA[id]),
  }),
);

export const SERVICE_ENQUIRY_EMAIL = CONTACT_CONFIG.email.value;

export const LEGACY_SERVICE_ROUTES = {
  "quality-deployment-support": "software-quality-assurance",
  "technical-analysis-planning": "business-analysis",
} as const;

export function resolveServiceSlug(slug: string): string {
  return Object.prototype.hasOwnProperty.call(LEGACY_SERVICE_ROUTES, slug)
    ? LEGACY_SERVICE_ROUTES[slug as keyof typeof LEGACY_SERVICE_ROUTES]
    : slug;
}

export function findService(slug: string): ProfessionalService | undefined {
  return SERVICES.find((service) => service.slug === resolveServiceSlug(slug));
}

export function findServiceCategory(id: ServiceCategoryId) {
  return SERVICE_CATEGORIES.find((category) => category.id === id);
}

export function filterServices(
  query: string,
  category: ServiceCategoryId | "all" = "all",
): readonly ProfessionalService[] {
  const tokens = query.toLocaleLowerCase("en").trim().split(/\s+/).filter(Boolean);
  return SERVICES.filter((service) => {
    if (category !== "all" && service.category !== category) return false;
    const text = [
      service.title,
      service.summary,
      service.overview,
      service.audience,
      service.positioning,
      ...service.capabilities,
      ...service.technologies,
      findServiceCategory(service.category)?.title ?? "",
    ]
      .join(" ")
      .toLocaleLowerCase("en");
    return tokens.every((token) => text.includes(token));
  });
}

export function getServiceEnquiry(title: string): { href: string; label: string } {
  return {
    href:
      `mailto:${SERVICE_ENQUIRY_EMAIL}?subject=` + encodeURIComponent(`Service enquiry: ${title}`),
    label: "Discuss this service",
  };
}

export const DEVELOPMENT_APPROACH = [
  {
    title: "Discover & understand",
    description:
      "Identify the problem, stakeholder needs, learning objectives, business requirements and existing challenges.",
  },
  {
    title: "Analyse & evaluate",
    description:
      "Investigate requirements, feasibility, constraints, risks and suitable alternatives.",
  },
  {
    title: "Plan & design",
    description:
      "Define the agreed scope, architecture or learning plan, deliverables and implementation strategy.",
  },
  {
    title: "Develop & implement",
    description: "Implement the agreed solution or deliver structured learning activities.",
  },
  {
    title: "Test & validate",
    description:
      "Evaluate functionality or learning outcomes, review improvements and validate agreed requirements.",
  },
  {
    title: "Deliver & support",
    description:
      "Provide agreed deliverables, documentation, knowledge transfer and continued support where applicable.",
  },
] as const;

export const LEARNING_APPROACH = [
  {
    title: "Assess",
    description: "Understand the learner’s grade, current knowledge and learning objectives.",
  },
  {
    title: "Plan",
    description: "Agree on suitable topics, language, teaching format and scheduling.",
  },
  {
    title: "Explain & demonstrate",
    description: "Use clear explanations, practical examples and guided activities.",
  },
  {
    title: "Practise",
    description: "Work through exercises and questions with suitable feedback.",
  },
  { title: "Review", description: "Review understanding, identify gaps and plan revision." },
  {
    title: "Progress",
    description: "Adapt the learning plan according to progress and availability.",
  },
] as const;

export const AUDIENCES = [
  [
    "Startups & entrepreneurs",
    "Software prototypes, digital products, websites and technical planning.",
  ],
  [
    "Small & medium businesses",
    "Applications, automation, reporting and digital process improvements.",
  ],
  ["Software development teams", "Backend, frontend, integration and testing support."],
  [
    "Professionals & freelancers",
    "Personal websites, portfolios and professional digital solutions.",
  ],
  [
    "Researchers & innovators",
    "Technical investigation, conceptual frameworks and prototype exploration.",
  ],
  ["School & university students", "ICT education, programming and technical learning guidance."],
  ["Parents & guardians", "Structured ICT tuition and personalised learning support."],
  ["Individuals & beginners", "Computer literacy, digital productivity and technology training."],
] as const;

export const SERVICE_PRINCIPLES = [
  [
    "Quality & reliability",
    "Maintainable solutions supported by appropriate testing and validation.",
  ],
  [
    "Security & privacy",
    "Responsible handling of information and consideration of security requirements.",
  ],
  [
    "Clear communication",
    "Transparent discussion of requirements, progress, limitations and expectations.",
  ],
  [
    "Maintainable engineering",
    "Structured implementation with consideration for future improvements.",
  ],
  [
    "Cost-conscious solutions",
    "Practical and affordable technologies evaluated against project needs.",
  ],
  [
    "User-centred approach",
    "Solutions and learning experiences designed around actual user requirements.",
  ],
  [
    "Continuous learning",
    "Ongoing development of technical knowledge and professional capabilities.",
  ],
  ["Professional integrity", "Accurate representation of capabilities and achievable outcomes."],
] as const;

export const ENGAGEMENTS = [
  ["Project-based development", "Software solutions with agreed scope and deliverables."],
  ["Short-term technical support", "Assistance with specific technical problems."],
  ["Ongoing maintenance", "Agreed application updates and maintenance."],
  ["Technical consultation", "Requirements discussion, feasibility and solution planning."],
  ["Research collaboration", "Technical investigation and prototype exploration."],
  ["Individual ICT classes", "Personalised learning sessions."],
  ["Group ICT classes", "Structured learning, subject to availability."],
  ["Technical workshops", "Topic-focused practical training."],
  ["Remote collaboration", "Online development, consultation or educational support."],
  ["Physical sessions", "Location-based learning or meetings, subject to availability."],
] as const;

export const SERVICE_FAQS = [
  {
    question: "What types of software projects do you undertake?",
    answer:
      "Discuss backend, web, database, integration, automation and related development requirements. Scope is assessed before work begins.",
  },
  {
    question: "Can you improve an existing application?",
    answer: "Yes, following an authorised review of the codebase and the issues to resolve.",
  },
  {
    question: "Do you provide services remotely?",
    answer: "Remote collaboration can be arranged depending on the requirements and availability.",
  },
  {
    question: "How much does a software project cost?",
    answer:
      "Pricing depends on scope, complexity, resources and agreed deliverables. Request an initial discussion.",
  },
  {
    question: "Do you provide website hosting?",
    answer:
      "Deployment assistance and hosting evaluation are available within scope. Hosting costs and ongoing operations are agreed separately.",
  },
  {
    question: "What grades do you teach ICT?",
    answer:
      "Enquiries are welcome for Grades 6–9, O/L Grades 10–11 and A/L Grades 12–13. Current syllabus coverage and availability will be confirmed before arranging classes.",
  },
  {
    question: "Are ICT classes available in English and Sinhala?",
    answer: "English and Sinhala learning arrangements can be discussed.",
  },
  {
    question: "Do you teach beginners with no programming experience?",
    answer: "Beginner-focused programming and computer literacy training can be arranged.",
  },
  {
    question: "Do you provide individual and group classes?",
    answer:
      "Individual and group options, online or physical, are subject to scheduling and location.",
  },
  {
    question: "Do you provide academic research support?",
    answer:
      "Research guidance and methodological support are available without dishonest completion of assessed work, fabricated evidence or misrepresentation of authorship.",
  },
  {
    question: "Do you offer AI and emerging technology development?",
    answer:
      "AI integration and exploratory prototypes may be scoped after evaluating feasibility, privacy and limitations.",
  },
  {
    question: "How can I start a project or arrange a class?",
    answer:
      "Send an enquiry with your requirements, desired outcomes and preferred arrangements. The next steps can then be discussed.",
  },
] as const;
