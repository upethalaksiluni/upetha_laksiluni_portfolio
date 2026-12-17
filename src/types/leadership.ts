export type LeadershipCategory = "academic-leadership" | "community-participation";

export type LeadershipStatus = "current-role" | "reported-participation";

export type LeadershipEvidence = "self-reported";

export interface LeadershipRecord {
  readonly id: string;
  readonly title: string;
  readonly organisation: string;
  readonly category: LeadershipCategory;
  readonly status: LeadershipStatus;
  readonly evidence: LeadershipEvidence;
  readonly role?: string;
  readonly programme?: string;
  readonly batch?: string;
  readonly period?: string;
  readonly description: string;
  readonly activities: readonly string[];
  readonly skills: readonly string[];
}
