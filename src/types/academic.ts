export type AcademicKind = "degree" | "higher-diploma" | "additional-study";

export type AcademicStatus =
  "in-progress" | "completed" | "completed-graduation-pending" | "completion-not-confirmed";

export type AcademicEvidence = "document-reviewed" | "self-reported";

export type CredentialCategory = "academic" | "professional-training" | "course-learning";

export type CredentialStatus = "awarded" | "training-completed" | "reported-completion";

export type CredentialDocumentStatus = "private" | "not-reviewed";

export interface AcademicRecord {
  readonly id: string;

  readonly title: string;

  readonly kind: AcademicKind;

  readonly institution: string;

  readonly deliveryInstitution?: string;

  readonly period: string;

  readonly status: AcademicStatus;

  readonly evidence: AcademicEvidence;

  readonly classification?: string;

  readonly awardDate?: string;

  readonly credits?: number;

  readonly description: string;

  readonly modules: readonly string[];

  readonly credentialId?: string;
}

export interface CredentialRecord {
  readonly id: string;

  readonly title: string;

  readonly category: CredentialCategory;

  readonly issuer: string;

  readonly institution?: string;

  readonly status: CredentialStatus;

  readonly evidence: AcademicEvidence;

  readonly documentStatus: CredentialDocumentStatus;

  readonly period?: string;

  readonly issueDate?: string;

  readonly completionDate?: string;

  readonly durationHours?: number;

  readonly classification?: string;

  readonly description: string;

  readonly learningAreas: readonly string[];
}

export interface CredentialGroup {
  readonly id: CredentialCategory;

  readonly title: string;

  readonly description: string;
}
