import "server-only";

import type { LeadershipRecord } from "@/types/leadership";

export const LEADERSHIP_RECORDS = [
  {
    id: "bis-batch-25-representative",
    title: "Batch Representative",
    organisation: "ICBT Campus",
    category: "academic-leadership",
    status: "current-role",
    evidence: "self-reported",
    programme: "BSc (Hons) Business Information Systems",
    batch: "25",
    period: "2026 – Present",
    description:
      "Supporting communication and coordination within BIS Batch 25, helping students remain informed and facilitating academic communication.",
    activities: [
      "Coordinate student communication within the batch.",
      "Distribute academic notices and important updates.",
      "Support communication between students and academic staff.",
      "Collect and communicate student queries.",
      "Assist with academic activity and meeting coordination.",
    ],
    skills: [
      "Leadership",
      "Student Coordination",
      "Professional Communication",
      "Team Collaboration",
      "Organisation",
      "Stakeholder Communication",
    ],
  },
  {
    id: "rotaract-icbt-participation",
    title: "Rotaract Club of ICBT Campus",
    organisation: "ICBT Campus",
    category: "community-participation",
    status: "reported-participation",
    evidence: "self-reported",
    role: "Participant",
    description:
      "Participation in the Rotaract Club of ICBT Campus as part of student society and community engagement activities.",
    activities: [],
    skills: ["Communication", "Collaboration", "Community Engagement"],
  },
] as const satisfies readonly LeadershipRecord[];

export function getLeadershipRecords(): readonly LeadershipRecord[] {
  return LEADERSHIP_RECORDS;
}
