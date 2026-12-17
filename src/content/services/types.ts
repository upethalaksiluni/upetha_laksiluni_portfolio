import type { ServiceMediaId } from "./media";

export type ServiceCategoryId =
  | "software-engineering"
  | "ai-data"
  | "cloud-quality"
  | "business-consulting"
  | "research-innovation"
  | "education-training";

export type ServiceIcon =
  | "server"
  | "web"
  | "database"
  | "integration"
  | "ai"
  | "quality"
  | "planning"
  | "research"
  | "education";

export interface ServiceImage {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption?: string;
}

export interface ServiceCategory {
  readonly id: ServiceCategoryId;
  readonly title: string;
  readonly shortTitle: string;
  readonly description: string;
  readonly icon: ServiceIcon;
  readonly cover: ServiceMediaId;
}

export interface ServiceProject {
  readonly slug: string;
  readonly title: string;
  readonly context: string;
}

export interface ServiceFAQ {
  readonly question: string;
  readonly answer: string;
}

export interface ServiceRecord {
  readonly slug: string;
  readonly title: string;
  readonly category: ServiceCategoryId;
  readonly icon: ServiceIcon;
  readonly summary: string;
  readonly overview: string;
  readonly capabilities: readonly string[];
  readonly deliverables: readonly string[];
  readonly technologies: readonly string[];
  readonly audience: string;
  readonly positioning: string;
  readonly projects: readonly ServiceProject[];
  readonly limitations: readonly string[];
  readonly faqs: readonly ServiceFAQ[];
  readonly coverId: ServiceMediaId;
  readonly galleryIds: readonly ServiceMediaId[];
  readonly learningSections?: readonly {
    readonly title: string;
    readonly items: readonly string[];
  }[];
  readonly learningSupport?: string;
  readonly classOptions?: readonly string[];
}

export interface ProfessionalService extends Omit<ServiceRecord, "coverId" | "galleryIds"> {
  readonly cover: ServiceImage;
  readonly gallery: readonly ServiceImage[];
}
