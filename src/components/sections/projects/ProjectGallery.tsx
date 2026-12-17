"use client";

import { MediaGallery, type MediaGalleryImage } from "@/components/media/MediaGallery";

import { PROJECTS_CONFIG, PROJECT_VERIFICATION_LABELS } from "@/config/projects.config";

import type { ProjectGalleryCategory, ProjectGalleryImage } from "@/types/project";

interface ProjectGalleryProps {
  /*
   * Only public project images must be supplied.
   */
  readonly images: readonly ProjectGalleryImage[];
}

const categoryLabels: Readonly<Record<ProjectGalleryCategory, string>> = {
  overview: "Overview",
  interface: "Interface",
  dashboard: "Dashboard",
  feature: "Feature",
  architecture: "Architecture",
  database: "Database",
  api: "API",
  testing: "Testing",
  mobile: "Mobile",
  deployment: "Deployment",
  other: "Other",
};

export function ProjectGallery({ images }: ProjectGalleryProps) {
  const mediaImages: readonly MediaGalleryImage[] = images.map((image) => ({
    id: image.id,

    src: image.src,

    alt: image.alt,

    width: image.width,

    height: image.height,

    ...(image.caption !== undefined ? { caption: image.caption } : {}),

    metadata: `${categoryLabels[image.category]} · ${
      PROJECT_VERIFICATION_LABELS[image.verification]
    }`,
  }));

  return (
    <MediaGallery
      images={mediaImages}
      variant="project"
      title="Project gallery"
      emptyMessage="No screenshots are currently published for this project."
      enableKeyboardNavigation={PROJECTS_CONFIG.gallery.enableKeyboardNavigation}
    />
  );
}
