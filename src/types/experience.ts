export type EmploymentType = "full-time" | "internship" | "leadership" | "contract" | "part-time";

export type EmploymentStatus = "current" | "completed" | "unconfirmed";

export interface ProfessionalExperience {
  readonly id: string;
  readonly organisation: string;
  readonly position: string;
  readonly employmentType: EmploymentType;
  readonly location: string;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly status: EmploymentStatus;
  readonly dateLabel: string;
  readonly summary: string;
  readonly responsibilities: readonly string[];
  readonly capabilities: readonly string[];
  readonly contributionIds: readonly string[];
  readonly displayOrder: number;
  readonly published: boolean;
}
