import "server-only";

import type { AcademicRecord, CredentialRecord, CredentialGroup } from "@/types/academic";

const HIGHER_DIPLOMA = {
  id: "higher-diploma",
  title: "Higher Diploma in Computing and Software Engineering",
  kind: "higher-diploma",
  institution: "Cardiff Metropolitan University",
  deliveryInstitution: "ICBT Campus, Sri Lanka",
  period: "Academic years 2022/23 – 2025/26",
  status: "completed",
  evidence: "document-reviewed",
  classification: "Merit",
  awardDate: "2025-11-17",
  credits: 240,
  description:
    "Academic study in software engineering and computing, including programming, database development, systems analysis and application development.",
  modules: [
    "Computer Architecture",
    "Fundamentals in Programming",
    "Business Information Systems",
    "System Analysis and Design",
    "Computer Networks",
    "Database Design and Development",
    "Object Oriented Programming",
    "Professional Practice",
    "Web Application Development",
    "Data Structures and Algorithms",
    "Mobile Application Development",
    "Project Management",
    "Service Oriented Computing",
    "Business Analytics",
    "Computing Project",
  ],
  credentialId: "higher-diploma",
} as const satisfies AcademicRecord;

export const ACADEMIC_RECORDS: readonly AcademicRecord[] = [
  {
    id: "business-information-systems",
    title: "BSc (Hons) Business Information Systems (Top-Up)",
    kind: "degree",
    institution: "Cardiff Metropolitan University",
    deliveryInstitution: "ICBT Campus, Sri Lanka",
    period: "May 2026 – May 2027",
    status: "in-progress",
    evidence: "self-reported",
    description:
      "Undergraduate study combining business information systems, technology management, cybersecurity, professional ethics, business intelligence and academic research.",
    modules: [
      "Technology Project Management",
      "Professional and Ethical Issues in IT",
      "Cybersecurity and Cryptography",
      "Analytics and Business Intelligence",
      "Business Information Systems",
      "Undergraduate Dissertation",
    ],
  },

  HIGHER_DIPLOMA,

  {
    id: "advanced-software-ai",
    title: "Advanced Software Engineering and Artificial Intelligence",
    kind: "additional-study",
    institution: "C-Clarke International Institute of Digital Sciences",
    period: "March 2025 – March 2026 (reported study period)",
    status: "completed-graduation-pending",
    evidence: "self-reported",
    description:
      "Completed studies in software engineering and artificial intelligence, as reported by the portfolio owner. Graduation is pending; the formal qualification award has not been independently verified.",
    modules: [],
  },
];

export const CREDENTIAL_GROUPS: readonly CredentialGroup[] = [
  {
    id: "academic",
    title: "Academic qualifications",
    description: "Awarded academic qualifications supported by reviewed documents.",
  },
  {
    id: "professional-training",
    title: "Professional training",
    description: "Structured training programmes and technical learning.",
  },
  {
    id: "course-learning",
    title: "Reported course learning",
    description:
      "Course completions reported in the professional content register, pending review of the original certificates.",
  },
];

export const CREDENTIAL_RECORDS: readonly CredentialRecord[] = [
  {
    id: HIGHER_DIPLOMA.credentialId,
    title: HIGHER_DIPLOMA.title,
    category: "academic",
    issuer: HIGHER_DIPLOMA.institution,
    institution: HIGHER_DIPLOMA.deliveryInstitution,
    status: "awarded",
    evidence: "document-reviewed",
    documentStatus: "private",
    issueDate: HIGHER_DIPLOMA.awardDate,
    classification: HIGHER_DIPLOMA.classification,
    description:
      "Academic qualification awarded with Merit, supported by the supplied award certificate and student transcript.",
    learningAreas: [
      "Software Engineering",
      "Application Development",
      "Database Systems",
      "Systems Analysis",
      "240 academic credits",
    ],
  },

  {
    id: "aws-academy-cloud-foundations",
    title: "AWS Academy Cloud Foundations",
    category: "professional-training",
    issuer: "AWS Academy",
    institution: "University of Moratuwa, Sri Lanka",
    status: "training-completed",
    evidence: "document-reviewed",
    documentStatus: "private",
    period: "8 November 2025 – 7 May 2026",
    completionDate: "2026-05-07",
    issueDate: "2026-06-17",
    durationHours: 40,
    description:
      "Forty-hour professional cloud training programme supported by a Letter of Participation. This is AWS Academy training, not an AWS Certified Cloud Practitioner professional certification.",
    learningAreas: [
      "Cloud Concepts",
      "Cloud Economics and Billing",
      "AWS Global Infrastructure",
      "AWS Cloud Security",
      "Networking and Content Delivery",
      "Compute",
      "Storage",
      "Databases",
      "Cloud Architecture",
      "Automatic Scaling and Monitoring",
    ],
  },

  {
    id: "generative-ai-llm-learning",
    title: "Generative AI and Large Language Models for Beginners",
    category: "course-learning",
    issuer: "Alison",
    status: "reported-completion",
    evidence: "self-reported",
    documentStatus: "not-reviewed",
    completionDate: "2024-09-20",
    description:
      "Reported introductory course learning in generative artificial intelligence and large language models.",
    learningAreas: ["Generative AI", "Large Language Models"],
  },

  {
    id: "sqlite-node-learning",
    title: "Creating a Local SQLite Database with Node.js",
    category: "course-learning",
    issuer: "Alison",
    status: "reported-completion",
    evidence: "self-reported",
    documentStatus: "not-reviewed",
    completionDate: "2024-09-20",
    description: "Reported course learning in local database development using SQLite and Node.js.",
    learningAreas: ["SQLite", "Node.js"],
  },

  {
    id: "linux-beginners-learning",
    title: "Linux for Absolute Beginners",
    category: "course-learning",
    issuer: "Alison",
    status: "reported-completion",
    evidence: "self-reported",
    documentStatus: "not-reviewed",
    completionDate: "2023-03-19",
    description: "Reported introductory course learning in the Linux operating system.",
    learningAreas: ["Linux Fundamentals", "Operating Systems"],
  },
];

export const ACADEMIC_STATUS_LABELS = {
  "in-progress": "In progress",
  completed: "Completed",
  "completed-graduation-pending": "Completed · Graduation pending",
  "completion-not-confirmed": "Completion not confirmed",
} as const;

export const CREDENTIAL_STATUS_LABELS = {
  awarded: "Awarded",
  "training-completed": "Training completed",
  "reported-completion": "Reported completion",
} as const;

export const EVIDENCE_LABELS = {
  "document-reviewed": "Supporting document reviewed",
  "self-reported": "Self-reported",
} as const;

export function getCredentialsByCategory(
  category: CredentialRecord["category"],
): readonly CredentialRecord[] {
  return CREDENTIAL_RECORDS.filter((credential) => credential.category === category);
}

export function formatAcademicDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
