import "server-only";

import Image from "next/image";
import type { ReactNode } from "react";

import type { PublicResearchRecord } from "@/lib/research/research-publication";
import type { ResearchImage } from "@/types/research";

import styles from "./ResearchEnhancements.module.css";

type EditorialSlot = "overview" | "background" | "framework" | "limitations" | "future-work";

const SECTION_IMAGES: Readonly<Record<string, Partial<Record<EditorialSlot, string>>>> = {
  "wearable-ballistic-protection": {
    overview: "wearable-overview",
    framework: "wearable-design",
    limitations: "wearable-design",
    "future-work": "wearable-overview",
  },

  "decoy-stego-cryptography": {
    overview: "communication-concept",
    background: "cybersecurity-context",
    limitations: "communication-concept",
    "future-work": "cybersecurity-context",
  },

  "ar-ai-residential-planning": {
    overview: "residential-ai",
    framework: "residential-ar",
    limitations: "architect-planning",
    "future-work": "family-planning",
  },
};

export function getResearchSectionImage(
  research: PublicResearchRecord,
  slot: EditorialSlot,
): ResearchImage | undefined {
  const id = SECTION_IMAGES[research.slug]?.[slot];

  if (!id) return undefined;

  return research.gallery.find(
    (image) =>
      image.id === id && image.approval === "approved" && image.kind === "conceptual-illustration",
  );
}

interface Props {
  readonly image: ResearchImage | undefined;
  readonly children: ReactNode;
}

export function ResearchEditorialLayout({ image, children }: Props) {
  if (!image) {
    return <>{children}</>;
  }

  return (
    <div className={styles.editorial} data-research-editorial>
      <div className={styles.editorialText}>{children}</div>

      <figure className={styles.figure}>
        <Image
          className={styles.figureImage}
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 1050px) 35vw, 100vw"
          loading="lazy"
        />

        <figcaption className={styles.figureCaption}>{image.caption}</figcaption>
      </figure>
    </div>
  );
}
