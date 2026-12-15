export type ContributionCategory =
  "corporate-web" | "public-sector" | "hospitality" | "enterprise-systems" | "cloud" | "mobile";

export interface ProfessionalContribution {
  readonly id: string;
  readonly title: string;
  readonly category: ContributionCategory;
  readonly organisation: string;
  readonly summary: string;
  readonly engineeringAreas: readonly string[];
  readonly experienceIds: readonly string[];
  readonly displayOrder: number;
  readonly published: boolean;
}
