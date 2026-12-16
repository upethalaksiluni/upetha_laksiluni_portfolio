import type { ProjectGalleryImage } from "@/types/project";

/**
 * Independent project gallery test fixture.
 *
 * These records reference existing project cover artwork.
 *
 * They are NOT authentic application screenshots.
 *
 * This fixture must remain inside the testing environment
 * and must never be imported by production application code.
 */

export const PROJECT_GALLERY_FIXTURE = [
  {
    id: "test-gallery-overview",

    src: "/images/projects/skillbridge-ai/cover.jpg",

    alt: "Test fixture: SkillBridge AI cover artwork",

    caption: "Test artwork 1 — not an application screenshot.",

    width: 1920,

    height: 1080,

    category: "overview",

    displayOrder: 1,

    visible: true,

    verification: "self-reported",
  },

  {
    id: "test-gallery-interface",

    src: "/images/projects/worksphere/cover.jpg",

    alt: "Test fixture: WorkSphere cover artwork",

    caption: "Test artwork 2 — not an application screenshot.",

    width: 3200,

    height: 2400,

    category: "interface",

    displayOrder: 2,

    visible: true,

    verification: "self-reported",
  },

  {
    id: "test-gallery-mobile",

    src: "/images/projects/ai-chat/cover.jpg",

    alt: "Test fixture: AI Chat cover artwork",

    caption: "Test artwork 3 — not an application screenshot.",

    width: 1147,

    height: 860,

    category: "mobile",

    displayOrder: 3,

    visible: true,

    verification: "self-reported",
  },
] as const satisfies readonly ProjectGalleryImage[];
