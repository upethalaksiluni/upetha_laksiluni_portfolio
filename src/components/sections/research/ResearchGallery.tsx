import "server-only";

import { MediaGallery, type MediaGalleryImage } from "@/components/media/MediaGallery";

import {
  RESEARCH_CONFIG,
  RESEARCH_EVIDENCE_LABELS,
  RESEARCH_IMAGE_KIND_LABELS,
} from "@/config/research.config";

import type { PublicResearchRecord } from "@/lib/research/research-publication";

import styles from "./ResearchGallery.module.css";

interface ResearchGalleryProps {
  readonly research: PublicResearchRecord;
}

/*
 * The publication layer validates, approves,
 * filters and orders public research images.
 *
 * This adapter only prepares their presentation.
 */

export function ResearchGallery({ research }: ResearchGalleryProps) {
  if (research.gallery.length === 0) {
    return null;
  }

  const frameworkDiagramIds = new Set(research.conceptualFramework?.diagramIds ?? []);

  const images: readonly MediaGalleryImage[] = research.gallery.map((image) => {
    const metadata: string[] = [
      RESEARCH_IMAGE_KIND_LABELS[image.kind],

      RESEARCH_EVIDENCE_LABELS[image.verification],
    ];

    if (frameworkDiagramIds.has(image.id)) {
      metadata.push("Referenced in conceptual framework");
    }

    return {
      id: image.id,

      src: image.src,

      alt: image.alt,

      width: image.width,

      height: image.height,

      caption: image.caption,

      metadata: metadata.join(" · "),
    };
  });

  return (
    <MediaGallery
      key={research.id}
      images={images}
      variant="research"
      title="Research gallery"
      emptyMessage="No research illustrations are currently published."
      enableKeyboardNavigation={RESEARCH_CONFIG.gallery.enableKeyboardNavigation}
      className={styles.researchGallery}
    />
  );
}
