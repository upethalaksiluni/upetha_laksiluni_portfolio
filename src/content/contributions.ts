import type { ProfessionalContribution } from "@/types/contribution";

export const PROFESSIONAL_CONTRIBUTIONS = [
  {
    id: "corporate-web-platforms",
    title: "Corporate Web Platforms",
    category: "corporate-web",
    organisation: "Cyber-Intel Online Private Limited",
    summary:
      "Contributed to corporate website development, application architecture, content delivery and security improvements.",
    engineeringAreas: [
      "Web Development",
      "Application Architecture",
      "Content Delivery",
      "Application Security",
    ],
    experienceIds: ["cyber-intel-software-engineer"],
    displayOrder: 1,
    published: false,
  },
  {
    id: "public-sector-platforms",
    title: "Public-Sector Digital Platforms",
    category: "public-sector",
    organisation: "Cyber-Intel Online Private Limited",
    summary: "Supported the development and deployment of web-based public service platforms.",
    engineeringAreas: [
      "E-Governance",
      "Web Accessibility",
      "System Integration",
      "Application Deployment",
    ],
    experienceIds: ["cyber-intel-software-engineer"],
    displayOrder: 2,
    published: false,
  },
  {
    id: "hospitality-websites",
    title: "Hospitality Web Solutions",
    category: "hospitality",
    organisation: "Cyber-Intel Online Private Limited",
    summary:
      "Contributed to commercial website solutions for hospitality businesses, including responsive interfaces and digital asset delivery.",
    engineeringAreas: [
      "Responsive Web Development",
      "UI Engineering",
      "Asset Delivery",
      "Commercial Web Solutions",
    ],
    experienceIds: ["cyber-intel-software-engineer"],
    displayOrder: 3,
    published: false,
  },
  {
    id: "point-of-sale-systems",
    title: "Point-of-Sale Systems",
    category: "enterprise-systems",
    organisation: "Cyber-Intel Online Private Limited",
    summary:
      "Contributed to transaction-oriented software systems supporting commercial operations and inventory synchronisation.",
    engineeringAreas: [
      "Transaction Processing",
      "Inventory Management",
      "Backend Engineering",
      "Database Integration",
    ],
    experienceIds: ["cyber-intel-software-engineer"],
    displayOrder: 4,
    published: false,
  },
  {
    id: "cloud-applications",
    title: "Cloud-Based Web Applications",
    category: "cloud",
    organisation: "Cyber-Intel Online Private Limited",
    summary:
      "Supported cloud-hosted application development and deployment within enterprise software environments.",
    engineeringAreas: [
      "Cloud Deployment",
      "Multi-Tenant Architecture",
      "Application Integration",
      "DevOps",
    ],
    experienceIds: ["cyber-intel-software-engineer"],
    displayOrder: 5,
    published: false,
  },
  {
    id: "mobile-applications",
    title: "Cross-Platform Mobile Applications",
    category: "mobile",
    organisation: "Cyber-Intel Online Private Limited",
    summary:
      "Contributed to mobile application interfaces, API integration and cross-platform software development.",
    engineeringAreas: [
      "Mobile Development",
      "Cross-Platform Applications",
      "API Integration",
      "UI Engineering",
    ],
    experienceIds: ["cyber-intel-software-engineer"],
    displayOrder: 6,
    published: false,
  },
] as const satisfies readonly ProfessionalContribution[];

export function getPublishedContributions(): ProfessionalContribution[] {
  return PROFESSIONAL_CONTRIBUTIONS.filter((contribution) => contribution.published).sort(
    (first, second) => first.displayOrder - second.displayOrder,
  );
}
