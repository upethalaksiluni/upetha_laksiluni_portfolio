// @vitest-environment jsdom

import { createElement, type ComponentProps } from "react";

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ResearchDetail } from "@/components/sections/research/ResearchDetail";

import { createResearch } from "@/lib/research/create-research";

import {
  validateResearchCollection,
  ResearchCollectionValidationError,
} from "@/lib/research/research-collection";

import {
  getPublicResearch,
  type PublicResearchRecord,
  type ResearchPublicationContext,
} from "@/lib/research/research-publication";

import type { ResearchImage, ResearchRecord } from "@/types/research";

/* =========================================================
   IMAGE MOCK
   ========================================================= */

vi.mock("next/image", () => ({
  default: (props: ComponentProps<"img">) => createElement("img", props),
}));

/* =========================================================
   SYNTHETIC PUBLICATION CONTEXT
   ========================================================= */

const TEST_CONTEXT: ResearchPublicationContext = {
  projectIds: [],

  skillIds: [],

  publicProjectIds: [],

  publicSkillIds: [],
};

/* =========================================================
   SYNTHETIC MEDIA FIXTURES
   ========================================================= */

const APPROVED_COVER: ResearchImage = {
  id: "approved-cover",

  src: "/images/research/media-fixture/cover.png",

  alt: "Synthetic research cover",

  width: 1600,

  height: 900,

  caption: "Synthetic cover for component testing.",

  kind: "conceptual-illustration",

  approval: "approved",

  verification: "source-reviewed",

  displayOrder: 1,
};

const APPROVED_DIAGRAM: ResearchImage = {
  ...APPROVED_COVER,

  id: "approved-diagram",

  src: "/images/research/media-fixture/diagram.png",

  alt: "Synthetic framework diagram",

  caption: "Synthetic conceptual framework illustration.",

  kind: "conceptual-diagram",

  displayOrder: 2,
};

const PENDING_IMAGE: ResearchImage = {
  ...APPROVED_DIAGRAM,

  id: "pending-image",

  src: "/images/research/media-fixture/pending.png",

  alt: "Unapproved synthetic research image",

  caption: "Unapproved synthetic media.",

  approval: "pending-review",

  verification: "pending-review",

  displayOrder: 3,
};

/* =========================================================
   RESEARCH FIXTURE FACTORY
   ========================================================= */

function makeResearch(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  const base = createResearch({
    id: "media-fixture",

    slug: "media-fixture",

    title: "Synthetic research media study",

    summary: "Synthetic research media integration fixture.",

    description: "This research record exists solely for automated testing.",

    category: "systems-engineering",

    type: "independent",

    status: "proposed",

    publicationStatus: "approved-public",

    verification: "source-reviewed",

    validation: "conceptual-only",
  });

  return {
    ...base,

    ...overrides,
  };
}

/* =========================================================
   VALIDATED PUBLIC PROJECTION
   ========================================================= */

function projectOne(research: ResearchRecord): PublicResearchRecord {
  const validation = validateResearchCollection([research], TEST_CONTEXT);

  if (!validation.success) {
    throw new Error(
      `Invalid synthetic research fixture:\n${JSON.stringify(validation.issues, null, 2)}`,
    );
  }

  const publicRecords = getPublicResearch([research], TEST_CONTEXT);

  expect(publicRecords).toHaveLength(1);

  const record = publicRecords[0];

  if (!record) {
    throw new Error("Expected one public research test fixture.");
  }

  return record;
}

afterEach(() => {
  cleanup();
});

/* =========================================================
   RESEARCH DETAIL MEDIA INTEGRATION
   ========================================================= */

describe("Research detail media integration", () => {
  it("RMED001 - hides absent optional cover and gallery components", () => {
    const research = projectOne(makeResearch());

    const { container } = render(<ResearchDetail research={research} />);

    expect(container.querySelector("[data-research-cover]")).toBeNull();

    expect(container.querySelector("[data-research-gallery]")).toBeNull();
  });

  it("RMED002 - renders an approved cover with its caption and classification", () => {
    const research = projectOne(
      makeResearch({
        coverImage: APPROVED_COVER,
      }),
    );

    const { container } = render(<ResearchDetail research={research} />);

    const figure = container.querySelector<HTMLElement>("[data-research-cover]");

    if (!figure) {
      throw new Error("Expected research cover figure.");
    }

    const cover = within(figure);

    expect(
      cover.getByRole("img", {
        name: APPROVED_COVER.alt,
      }),
    ).toBeTruthy();

    expect(cover.getByText(APPROVED_COVER.caption)).toBeTruthy();

    expect(cover.getByText("Conceptual Illustration · Supporting Sources Reviewed")).toBeTruthy();
  });

  it("RMED003 - preserves direct navigation to an approved original cover", () => {
    const research = projectOne(
      makeResearch({
        coverImage: APPROVED_COVER,
      }),
    );

    render(<ResearchDetail research={research} />);

    const link = screen.getByRole("link", {
      name: `Open original research cover: ${APPROVED_COVER.alt}`,
    });

    expect(link.getAttribute("href")).toBe(APPROVED_COVER.src);
  });

  it("RMED004 - provides a meaningful cover failure state", () => {
    const research = projectOne(
      makeResearch({
        coverImage: APPROVED_COVER,
      }),
    );

    render(<ResearchDetail research={research} />);

    const image = screen.getByRole("img", {
      name: APPROVED_COVER.alt,
    });

    fireEvent.error(image);

    expect(screen.getByText("Research cover image could not be loaded.")).toBeTruthy();

    expect(
      screen.queryByRole("img", {
        name: APPROVED_COVER.alt,
      }),
    ).toBeNull();

    expect(
      screen.queryByRole("link", {
        name: `Open original research cover: ${APPROVED_COVER.alt}`,
      }),
    ).toBeNull();
  });

  it("RMED005 - integrates the approved research gallery", () => {
    const research = projectOne(
      makeResearch({
        gallery: [APPROVED_DIAGRAM],
      }),
    );

    const { container } = render(<ResearchDetail research={research} />);

    expect(
      screen.getByRole("heading", {
        level: 2,

        name: "Research gallery",
      }),
    ).toBeTruthy();

    expect(container.querySelector("[data-research-gallery-dialog]")).toBeTruthy();

    expect(
      screen.getByRole("img", {
        name: APPROVED_DIAGRAM.alt,
      }),
    ).toBeTruthy();
  });

  it("RMED006 - identifies approved framework diagrams without disclosing unapproved gallery media", () => {
    const research = projectOne(
      makeResearch({
        gallery: [APPROVED_DIAGRAM, PENDING_IMAGE],

        conceptualFramework: {
          title: "Synthetic conceptual framework",

          description: "Synthetic framework for testing approved media relationships.",

          /*
           * Only approved diagrams may be referenced
           * by the validated conceptual framework.
           *
           * Pending images may remain in the internal
           * gallery but must not be publicly rendered.
           */

          diagramIds: [APPROVED_DIAGRAM.id],

          referenceIds: [],

          evidenceIds: [],
        },
      }),
    );

    expect(research.conceptualFramework?.diagramIds).toEqual([APPROVED_DIAGRAM.id]);

    expect(research.gallery.map((image) => image.id)).toEqual([APPROVED_DIAGRAM.id]);

    render(<ResearchDetail research={research} />);

    const frameworkLink = screen.getByRole("link", {
      name: "View framework diagrams in research gallery",
    });

    expect(frameworkLink.getAttribute("href")).toBe("#research-gallery");

    expect(screen.getByText(/Referenced in conceptual framework/u)).toBeTruthy();

    expect(
      screen.getByRole("img", {
        name: APPROVED_DIAGRAM.alt,
      }),
    ).toBeTruthy();

    expect(
      screen.queryByRole("img", {
        name: PENDING_IMAGE.alt,
      }),
    ).toBeNull();

    expect(screen.queryByText(PENDING_IMAGE.caption)).toBeNull();
  });

  it("RMED007 - excludes unapproved gallery and cover metadata", () => {
    const research = projectOne(
      makeResearch({
        coverImage: {
          ...APPROVED_COVER,

          approval: "pending-review",

          verification: "pending-review",
        },

        gallery: [PENDING_IMAGE],
      }),
    );

    const { container } = render(<ResearchDetail research={research} />);

    expect(container.querySelector("[data-research-cover]")).toBeNull();

    expect(container.querySelector("[data-research-gallery]")).toBeNull();

    expect(container.innerHTML).not.toContain(APPROVED_COVER.src);

    expect(container.innerHTML).not.toContain(PENDING_IMAGE.src);
  });

  it("RMED008 - hides framework media navigation when no approved diagrams are associated", () => {
    const research = projectOne(
      makeResearch({
        gallery: [PENDING_IMAGE],

        conceptualFramework: {
          title: "Synthetic unillustrated framework",

          description: "A synthetic framework without approved illustrations.",

          diagramIds: [],

          referenceIds: [],

          evidenceIds: [],
        },
      }),
    );

    expect(research.gallery).toEqual([]);

    expect(research.conceptualFramework?.diagramIds).toEqual([]);

    const { container } = render(<ResearchDetail research={research} />);

    expect(
      screen.getByRole("heading", {
        level: 2,

        name: "Conceptual framework",
      }),
    ).toBeTruthy();

    expect(
      screen.queryByRole("link", {
        name: "View framework diagrams in research gallery",
      }),
    ).toBeNull();

    expect(
      screen.queryByRole("link", {
        name: "View framework cover image",
      }),
    ).toBeNull();

    expect(container.querySelector("[data-research-gallery]")).toBeNull();
  });

  it("RMED009 - rejects invalid framework relationships to pending research diagrams", () => {
    const validResearch = makeResearch({
      gallery: [PENDING_IMAGE],

      conceptualFramework: {
        title: "Synthetic conceptual framework",

        description: "Synthetic framework for publication boundary testing.",

        diagramIds: [],

        referenceIds: [],

        evidenceIds: [],
      },
    });

    /*
     * First establish a valid baseline.
     * Then change only the diagram relationship.
     */

    projectOne(validResearch);

    const framework = validResearch.conceptualFramework;

    if (!framework) {
      throw new Error("Expected synthetic conceptual framework.");
    }

    const invalidResearch: ResearchRecord = {
      ...validResearch,

      conceptualFramework: {
        ...framework,

        diagramIds: [PENDING_IMAGE.id],
      },
    };

    expect(() => getPublicResearch([invalidResearch], TEST_CONTEXT)).toThrow(
      ResearchCollectionValidationError,
    );
  });
});
