import "server-only";

import type { ResearchImage } from "@/types/research";

export const ADDITIONAL_APPROVED_RESEARCH_MEDIA: Readonly<
  Record<string, readonly ResearchImage[]>
> = {
  "ar-ai-residential-planning": [
    {
      id: "architect-planning",
      src: "/images/research/ar-ai-residential-planning/architect-planning.png",
      alt: "Architect viewing an illustrative holographic residential design.",
      width: 1672,
      height: 941,
      caption:
        "AI-generated architectural planning concept illustration; not a validated implementation.",
      kind: "conceptual-illustration",
      approval: "approved",
      verification: "self-reported",
      displayOrder: 10,
    },
    {
      id: "family-planning",
      src: "/images/research/ar-ai-residential-planning/family-planning.png",
      alt: "Family and designer exploring an illustrative holographic house model.",
      width: 1672,
      height: 941,
      caption: "AI-generated human-centred residential planning concept illustration.",
      kind: "conceptual-illustration",
      approval: "approved",
      verification: "self-reported",
      displayOrder: 11,
    },
  ],
  "decoy-stego-cryptography": [
    {
      id: "cybersecurity-context",
      src: "/images/research/decoy-stego-cryptography/cybersecurity-context.png",
      alt: "Illustrative enterprise information-security and digital network concept.",
      width: 1672,
      height: 941,
      caption:
        "AI-generated cybersecurity context illustration; not the dissertation framework or a validated implementation.",
      kind: "conceptual-illustration",
      approval: "approved",
      verification: "self-reported",
      displayOrder: 10,
    },
  ],
};
