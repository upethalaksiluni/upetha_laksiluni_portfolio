import "server-only";

import type { ResearchImage } from "@/types/research";
import { ADDITIONAL_APPROVED_RESEARCH_MEDIA } from "./additional-approved-media.server";

interface ApprovedMedia {
  readonly coverImage?: ResearchImage;
  readonly gallery: readonly ResearchImage[];
}

const BASE_APPROVED_RESEARCH_MEDIA: Readonly<Record<string, ApprovedMedia>> = {
  "ar-ai-residential-planning": {
    coverImage: {
      id: "residential-cover",
      src: "/images/research/ar-ai-residential-planning/residential-cover.png",
      alt: "Concept illustration of residential planning with smart glasses.",
      width: 1586,
      height: 992,
      caption: "Conceptual research illustration; not a validated implementation.",
      kind: "conceptual-illustration",
      approval: "approved",
      verification: "self-reported",
      displayOrder: 1,
    },
    gallery: [
      {
        id: "residential-ai",
        src: "/images/research/ar-ai-residential-planning/residential-ai.png",
        alt: "Illustration of AR and AI-assisted residential planning.",
        width: 1000,
        height: 667,
        caption: "Conceptual research illustration; not a validated implementation.",
        kind: "conceptual-illustration",
        approval: "approved",
        verification: "self-reported",
        displayOrder: 2,
      },
      {
        id: "residential-ar",
        src: "/images/research/ar-ai-residential-planning/residential-ar.png",
        alt: "Conceptual augmented reality residential planning illustration.",
        width: 1254,
        height: 1254,
        caption: "Conceptual research illustration; not a validated implementation.",
        kind: "conceptual-illustration",
        approval: "approved",
        verification: "self-reported",
        displayOrder: 3,
      },
    ],
  },
  "decoy-stego-cryptography": {
    coverImage: {
      id: "communication-cover",
      src: "/images/research/decoy-stego-cryptography/communication-cover.png",
      alt: "Illustrative encrypted audio waveforms and a glass shield.",
      width: 1586,
      height: 992,
      caption: "Conceptual research illustration; not a validated implementation.",
      kind: "conceptual-illustration",
      approval: "approved",
      verification: "self-reported",
      displayOrder: 1,
    },
    gallery: [
      {
        id: "communication-concept",
        src: "/images/research/decoy-stego-cryptography/communication-concept.png",
        alt: "Conceptual enterprise communication security illustration.",
        width: 1536,
        height: 1024,
        caption: "Conceptual research illustration; not a validated implementation.",
        kind: "conceptual-illustration",
        approval: "approved",
        verification: "self-reported",
        displayOrder: 2,
      },
    ],
  },
  "wearable-ballistic-protection": {
    coverImage: {
      id: "wearable-concept",
      src: "/images/research/wearable-ballistic-protection/wearable-concept.png",
      alt: "Concept illustration of intelligent wearable safety research.",
      width: 1586,
      height: 992,
      caption: "Conceptual research illustration; not a validated implementation.",
      kind: "conceptual-illustration",
      approval: "approved",
      verification: "self-reported",
      displayOrder: 1,
    },
    gallery: [
      {
        id: "wearable-overview",
        src: "/images/research/wearable-ballistic-protection/wearable-overview.png",
        alt: "Conceptual overview of wearable personal safety research.",
        width: 3508,
        height: 2480,
        caption: "Conceptual research illustration; not a validated implementation.",
        kind: "conceptual-illustration",
        approval: "approved",
        verification: "self-reported",
        displayOrder: 2,
      },
      {
        id: "wearable-design",
        src: "/images/research/wearable-ballistic-protection/wearable-design.png",
        alt: "Illustrative wearable device concept.",
        width: 1280,
        height: 720,
        caption: "Conceptual research illustration; not a validated implementation.",
        kind: "conceptual-illustration",
        approval: "approved",
        verification: "self-reported",
        displayOrder: 3,
      },
    ],
  },
};

export const APPROVED_RESEARCH_MEDIA: Readonly<Record<string, ApprovedMedia>> = Object.fromEntries(
  Object.entries(BASE_APPROVED_RESEARCH_MEDIA).map(([id, media]) => [
    id,
    {
      ...media,
      gallery: [...media.gallery, ...(ADDITIONAL_APPROVED_RESEARCH_MEDIA[id] ?? [])],
    },
  ]),
);
