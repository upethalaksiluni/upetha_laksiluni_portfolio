import { createElement, type ComponentProps } from "react";

import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it, vi } from "vitest";

import { ResearchGallery } from "@/components/sections/research/ResearchGallery";

import { createResearch } from "@/lib/research/create-research";

import {
  getPublicResearch,
  type PublicResearchRecord,
  type ResearchPublicationContext,
} from "@/lib/research/research-publication";

import type { ResearchImage, ResearchRecord } from "@/types/research";

vi.mock("next/image", () => ({
  default: (props: ComponentProps<"img">) => createElement("img", props),
}));

const context: ResearchPublicationContext = {
  projectIds: [],
  skillIds: [],
  publicProjectIds: [],
  publicSkillIds: [],
};

const approvedDiagram: ResearchImage = {
  id: "approved-diagram",

  src: "/images/research/public-fixture/diagram.png",

  alt: "Synthetic conceptual research diagram",

  width: 1200,

  height: 800,

  caption: "Test-only diagram, not actual research evidence.",

  kind: "conceptual-diagram",

  approval: "approved",

  verification: "source-reviewed",

  displayOrder: 1,
};

const approvedIllustration: ResearchImage = {
  ...approvedDiagram,

  id: "approved-illustration",

  src: "/images/research/public-fixture/illustration.png",

  alt: "Synthetic conceptual research illustration",

  caption: "Test-only conceptual illustration.",

  kind: "conceptual-illustration",

  verification: "self-reported",

  displayOrder: 2,
};

const pendingImage: ResearchImage = {
  ...approvedDiagram,

  id: "pending-image",

  src: "/images/research/public-fixture/pending.png",

  alt: "Unapproved synthetic image",

  caption: "Pending synthetic media approval.",

  approval: "pending-review",

  verification: "pending-review",

  displayOrder: 3,
};

function makeResearch(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  const base = createResearch({
    id: "public-fixture",

    slug: "public-fixture",

    title: "Synthetic research gallery fixture",

    summary: "A synthetic research gallery test record.",

    description:
      "This fixture is exclusively for automated testing and does not represent actual research evidence.",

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

function projectOne(research: ResearchRecord): PublicResearchRecord {
  const records = getPublicResearch([research], context);

  expect(records).toHaveLength(1);

  const record = records[0];

  if (!record) {
    throw new Error("Expected one public synthetic research record.");
  }

  return record;
}

describe("Research gallery public media", () => {
  it("omits the optional gallery when no approved images exist", () => {
    const research = projectOne(
      makeResearch({
        gallery: [],
      }),
    );

    const html = renderToStaticMarkup(<ResearchGallery research={research} />);

    expect(html).toBe("");
  });

  it("renders approved diagrams with their research classifications", () => {
    const research = projectOne(
      makeResearch({
        gallery: [approvedDiagram],
      }),
    );

    const html = renderToStaticMarkup(<ResearchGallery research={research} />);

    expect(html).toContain("Research gallery");

    expect(html).toContain("Conceptual Framework Diagram");

    expect(html).toContain("Supporting Sources Reviewed");

    expect(html).toContain(approvedDiagram.caption);

    expect(html).toContain(approvedDiagram.alt);
  });

  it("does not disclose pending image metadata or paths", () => {
    const research = projectOne(
      makeResearch({
        gallery: [approvedDiagram, pendingImage],
      }),
    );

    const html = renderToStaticMarkup(<ResearchGallery research={research} />);

    expect(html).toContain(approvedDiagram.src);

    expect(html).not.toContain(pendingImage.src);

    expect(html).not.toContain(pendingImage.alt);

    expect(html).not.toContain(pendingImage.caption);

    expect(html).not.toContain(pendingImage.id);
  });

  it("preserves the publication layer image ordering", () => {
    const research = projectOne(
      makeResearch({
        gallery: [approvedIllustration, approvedDiagram],
      }),
    );

    const html = renderToStaticMarkup(<ResearchGallery research={research} />);

    const firstIndex = html.indexOf('data-gallery-item="approved-diagram"');

    const secondIndex = html.indexOf('data-gallery-item="approved-illustration"');

    expect(firstIndex).toBeGreaterThanOrEqual(0);

    expect(secondIndex).toBeGreaterThan(firstIndex);
  });

  it("provides native image links before hydration", () => {
    const research = projectOne(
      makeResearch({
        gallery: [approvedDiagram, approvedIllustration],
      }),
    );

    const html = renderToStaticMarkup(<ResearchGallery research={research} />);

    expect(html).toContain(`href="${approvedDiagram.src}"`);

    expect(html).toContain(`href="${approvedIllustration.src}"`);

    expect(html).toContain("data-research-gallery-dialog");

    expect(html).not.toContain("data-project-gallery-dialog");
  });

  it("does not produce a public gallery from a draft research record", () => {
    const draft = makeResearch({
      publicationStatus: "draft",

      gallery: [approvedDiagram, approvedIllustration],
    });

    const publicRecords = getPublicResearch([draft], context);

    expect(publicRecords).toHaveLength(0);
  });
});
