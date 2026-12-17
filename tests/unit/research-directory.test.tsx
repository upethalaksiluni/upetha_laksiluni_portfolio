// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { ResearchDirectory } from "@/components/sections/research/ResearchDirectory";

import { RESEARCH_CONFIG } from "@/config/research.config";

import { createResearch } from "@/lib/research/create-research";

import {
  getPublicResearch,
  type ResearchPublicationContext,
} from "@/lib/research/research-publication";

import type { ResearchRecord } from "@/types/research";

const TEST_CONTEXT: ResearchPublicationContext = {
  projectIds: [],
  skillIds: [],
  publicProjectIds: [],
  publicSkillIds: [],
};

function makeResearch(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  return {
    ...createResearch({
      id: "synthetic-research",
      slug: "synthetic-research",
      title: "Synthetic research fixture",
      summary: "Synthetic research used only for component testing.",
      description:
        "This fixture exists exclusively for testing research directory presentation and interactions.",
      category: "systems-engineering",
      type: "independent",
      status: "proposed",
      publicationStatus: "approved-public",
      verification: "source-reviewed",
      validation: "conceptual-only",
    }),

    ...overrides,
  };
}

const ALPHA = makeResearch({
  id: "alpha-research",
  slug: "alpha-research",
  title: "Adaptive Scheduling Study",
  category: "systems-engineering",
  secondaryCategories: ["artificial-intelligence"],
  type: "independent",
  status: "ongoing",
  featured: false,
  displayOrder: 2,
  technologies: [
    {
      id: "artificial-intelligence",
      usage: "examined",
      featured: true,
    },
  ],
});

const BETA = makeResearch({
  id: "beta-research",
  slug: "beta-research",
  title: "Battery Sensor Study",
  category: "wearable-technologies",
  type: "academic",
  status: "proposed",
  featured: true,
  displayOrder: 1,
  technologies: [
    {
      id: "sensor-technologies",
      usage: "proposed",
      featured: true,
    },
  ],
});

const DRAFT = makeResearch({
  id: "unpublished-research-fixture",
  slug: "unpublished-research-fixture",
  title: "Unpublished synthetic research",
  publicationStatus: "draft",
});

function renderDirectory(records: readonly ResearchRecord[] = [ALPHA, BETA]) {
  const publicResearch = getPublicResearch(records, TEST_CONTEXT);

  return render(<ResearchDirectory research={publicResearch} />);
}

afterEach(() => {
  cleanup();
});

describe("Research directory", () => {
  it("RDIR001 - presents an honest empty publication state", () => {
    renderDirectory([]);

    expect(
      screen.getByRole("heading", {
        name: "Research & Innovation",
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        name: "No research studies published yet",
      }),
    ).toBeTruthy();

    expect(screen.queryAllByRole("article")).toHaveLength(0);

    expect(screen.queryByRole("search")).toBeNull();
  });

  it("RDIR002 - displays approved research without unpublished records", () => {
    renderDirectory([ALPHA, BETA, DRAFT]);

    expect(screen.getAllByRole("article")).toHaveLength(2);

    expect(
      screen.getByRole("article", {
        name: ALPHA.title,
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("article", {
        name: BETA.title,
      }),
    ).toBeTruthy();

    expect(screen.queryByText(DRAFT.title)).toBeNull();
  });

  it("RDIR003 - searches research and clears the query", () => {
    renderDirectory();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search research",
      }),
      {
        target: {
          value: "battery",
        },
      },
    );

    expect(screen.getAllByRole("article")).toHaveLength(1);

    expect(
      screen.getByRole("article", {
        name: BETA.title,
      }),
    ).toBeTruthy();

    expect(screen.getByRole("status").textContent).toContain("of 1 research study");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear filters",
      }),
    );

    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("RDIR004 - combines category, type, status and technology filters", () => {
    renderDirectory();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Category",
      }),
      {
        target: {
          value: "artificial-intelligence",
        },
      },
    );

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Research type",
      }),
      {
        target: {
          value: "independent",
        },
      },
    );

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Research status",
      }),
      {
        target: {
          value: "ongoing",
        },
      },
    );

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Technology",
      }),
      {
        target: {
          value: "artificial-intelligence",
        },
      },
    );

    expect(screen.getAllByRole("article")).toHaveLength(1);

    expect(
      screen.getByRole("article", {
        name: ALPHA.title,
      }),
    ).toBeTruthy();
  });

  it("RDIR005 - presents and resets an empty search result", () => {
    renderDirectory();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search research",
      }),
      {
        target: {
          value: "no-matching-research-fixture",
        },
      },
    );

    expect(
      screen.getByRole("heading", {
        name: "No matching research",
      }),
    ).toBeTruthy();

    expect(screen.getByRole("status").textContent).toContain("0 research studies");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Reset search",
      }),
    );

    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("RDIR006 - sorts alphabetically and filters featured research", () => {
    renderDirectory();

    expect(screen.getAllByRole("article")[0]?.getAttribute("aria-label")).toBe(BETA.title);

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Sort by",
      }),
      {
        target: {
          value: "alphabetical",
        },
      },
    );

    expect(screen.getAllByRole("article")[0]?.getAttribute("aria-label")).toBe(ALPHA.title);

    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "Featured only",
      }),
    );

    expect(screen.getAllByRole("article")).toHaveLength(1);

    expect(
      screen.getByRole("article", {
        name: BETA.title,
      }),
    ).toBeTruthy();
  });

  it("RDIR007 - provides a fallback for missing and failed cover images", () => {
    const illustratedResearch = makeResearch({
      id: "illustrated-research",
      slug: "illustrated-research",
      title: "Illustrated research fixture",
      coverImage: {
        id: "fixture-cover",
        src: "/images/research/illustrated-research/cover.png",
        alt: "Synthetic conceptual illustration",
        width: 1200,
        height: 800,
        caption: "Test-only image metadata.",
        kind: "conceptual-illustration",
        approval: "approved",
        verification: "source-reviewed",
        displayOrder: 1,
      },
    });

    renderDirectory([ALPHA, illustratedResearch]);

    expect(screen.getAllByText("No cover image available.")).toHaveLength(1);

    const image = screen.getByRole("img", {
      name: "Synthetic conceptual illustration",
    });

    fireEvent.error(image);

    expect(screen.getAllByText("No cover image available.")).toHaveLength(2);
  });

  it("RDIR008 - paginates catalogue results and resets pagination after filtering", () => {
    const records = Array.from(
      {
        length: RESEARCH_CONFIG.researchPerPage + 1,
      },
      (_, index) =>
        makeResearch({
          id: `synthetic-study-${index + 1}`,
          slug: `synthetic-study-${index + 1}`,
          title: `Synthetic study ${index + 1}`,
          displayOrder: index + 1,
        }),
    );

    renderDirectory(records);

    expect(screen.getAllByRole("article")).toHaveLength(RESEARCH_CONFIG.researchPerPage);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Next",
      }),
    );

    expect(screen.getAllByRole("article")).toHaveLength(1);

    expect(screen.getByText("Page 2 of 2")).toBeTruthy();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search research",
      }),
      {
        target: {
          value: "synthetic",
        },
      },
    );

    expect(screen.getAllByRole("article")).toHaveLength(RESEARCH_CONFIG.researchPerPage);

    expect(screen.getByText("Page 1 of 2")).toBeTruthy();
  });
});
