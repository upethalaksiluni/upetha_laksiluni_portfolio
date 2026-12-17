// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { notFound } from "next/navigation";

import ResearchPage, { generateMetadata, generateStaticParams } from "@/app/research/[slug]/page";

import { ResearchCard } from "@/components/sections/research/ResearchCard";

import { getPublicResearchCatalogue } from "@/content/research/public.server";

import { createResearch } from "@/lib/research/create-research";

import {
  getPublicResearch,
  type ResearchPublicationContext,
} from "@/lib/research/research-publication";

import type { ResearchRecord } from "@/types/research";

/* =========================================================
   SERVER PROVIDER AND ROUTE MOCKS
   ========================================================= */

vi.mock("@/content/research/public.server", () => ({
  getPublicResearchCatalogue: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("TEST_RESEARCH_NOT_FOUND");
  }),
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
   SYNTHETIC RESEARCH FIXTURES
   ========================================================= */

const APPROVED_RESEARCH = createResearch({
  id: "approved-research-fixture",

  slug: "approved-research-fixture",

  title: "Synthetic Approved Research Study",

  summary: "A synthetic study used exclusively for component tests.",

  description:
    "This synthetic research record verifies detail-page behaviour without publishing actual research materials.",

  category: "systems-engineering",

  type: "independent",

  status: "ongoing",

  publicationStatus: "approved-public",

  verification: "source-reviewed",

  validation: "conceptual-only",
});

const DRAFT_RESEARCH: ResearchRecord = {
  ...APPROVED_RESEARCH,

  id: "draft-research-fixture",

  slug: "draft-research-fixture",

  title: "Synthetic Unpublished Research",

  publicationStatus: "draft",
};

/* =========================================================
   TEST HELPERS
   ========================================================= */

function pageProps(slug: string) {
  return {
    params: Promise.resolve({
      slug,
    }),
  };
}

function setCatalogue(records: readonly ResearchRecord[]): void {
  vi.mocked(getPublicResearchCatalogue).mockReturnValue(getPublicResearch(records, TEST_CONTEXT));
}

/* =========================================================
   TEST LIFECYCLE
   ========================================================= */

beforeEach(() => {
  vi.clearAllMocks();

  setCatalogue([APPROVED_RESEARCH, DRAFT_RESEARCH]);
});

afterEach(() => {
  cleanup();
});

/* =========================================================
   RESEARCH DETAIL ROUTE TESTS
   ========================================================= */

describe("Research detail routes", () => {
  it("RDET001 - generates no research routes for an unpublished catalogue", () => {
    setCatalogue([DRAFT_RESEARCH]);

    expect(generateStaticParams()).toEqual([]);
  });

  it("RDET002 - generates static parameters exclusively for approved research", () => {
    expect(generateStaticParams()).toEqual([
      {
        slug: APPROVED_RESEARCH.slug,
      },
    ]);
  });

  it("RDET003 - generates approved research metadata with indexing disabled", async () => {
    const metadata = await generateMetadata(pageProps(APPROVED_RESEARCH.slug));

    expect(metadata.title).toBe(APPROVED_RESEARCH.seo.title || APPROVED_RESEARCH.title);

    expect(metadata.robots).toEqual({
      index: false,
      follow: false,
    });

    expect(metadata.openGraph).toMatchObject({
      title: APPROVED_RESEARCH.title,
      description: APPROVED_RESEARCH.summary,
    });
  });

  it("RDET004 - exposes no unpublished research metadata", async () => {
    const metadata = await generateMetadata(pageProps(DRAFT_RESEARCH.slug));

    expect(metadata.title).toBe("Research not found");

    expect(metadata.robots).toEqual({
      index: false,
      follow: false,
    });

    expect(JSON.stringify(metadata)).not.toContain(DRAFT_RESEARCH.title);
  });

  it("RDET005 - rejects unpublished, unknown and invalid research slugs", async () => {
    const invalidSlugs = [
      DRAFT_RESEARCH.slug,
      "unknown-research",
      "../approved-research-fixture",
      "Approved-Research-Fixture",
      "%2e%2e",
    ];

    for (const slug of invalidSlugs) {
      await expect(ResearchPage(pageProps(slug))).rejects.toThrow("TEST_RESEARCH_NOT_FOUND");
    }

    expect(notFound).toHaveBeenCalledTimes(invalidSlugs.length);
  });

  it("RDET006 - renders approved research and hides absent optional sections", async () => {
    const element = await ResearchPage(pageProps(APPROVED_RESEARCH.slug));

    render(element);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: APPROVED_RESEARCH.title,
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Research overview",
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("navigation", {
        name: "Research breadcrumb",
      }),
    ).toBeTruthy();

    expect(
      screen.queryByRole("heading", {
        level: 2,
        name: "Abstract",
      }),
    ).toBeNull();

    expect(
      screen.queryByRole("heading", {
        level: 2,
        name: "Research findings",
      }),
    ).toBeNull();

    expect(screen.queryByText(DRAFT_RESEARCH.title)).toBeNull();
  });

  it("RDET007 - renders supplied research sections without inventing findings", async () => {
    const detailedResearch: ResearchRecord = {
      ...APPROVED_RESEARCH,

      abstract: "Synthetic research abstract.",

      background: "Synthetic research background.",

      problemStatement: "Synthetic research problem.",

      aim: "Synthetic research aim.",

      researchQuestions: ["What is the synthetic research question?"],

      objectives: ["Evaluate the synthetic research objective."],

      methodology: {
        approach: "secondary-data-only",

        summary: "Synthetic secondary-data methodology.",

        referenceIds: [],

        evidenceIds: [],
      },

      technologies: [
        {
          id: "artificial-intelligence",

          usage: "examined",

          featured: true,
        },
      ],

      limitations: ["The synthetic study has no empirical findings."],

      ethicalConsiderations: ["Synthetic ethical consideration."],

      safetyConsiderations: ["Synthetic safety consideration."],

      futureWork: ["Synthetic future research activity."],
    };

    setCatalogue([detailedResearch]);

    const element = await ResearchPage(pageProps(detailedResearch.slug));

    render(element);

    const headings = [
      "Abstract",
      "Background",
      "Research problem",
      "Research aim",
      "Research questions",
      "Research objectives",
      "Research methodology",
      "Relevant technologies",
      "Research limitations",
      "Ethical considerations",
      "Safety considerations",
      "Future work",
    ];

    for (const heading of headings) {
      expect(
        screen.getByRole("heading", {
          level: 2,
          name: heading,
        }),
      ).toBeTruthy();
    }

    expect(screen.getByText("Examined in Research")).toBeTruthy();

    expect(
      screen.queryByRole("heading", {
        level: 2,
        name: "Research findings",
      }),
    ).toBeNull();
  });

  it("RDET008 - links approved research cards to their canonical detail routes", () => {
    const research = getPublicResearch([APPROVED_RESEARCH], TEST_CONTEXT)[0];

    if (!research) {
      throw new Error("Approved synthetic research fixture missing.");
    }

    render(<ResearchCard research={research} />);

    const link = screen.getByRole("link", {
      name: `Explore research: ${research.title}`,
    });

    expect(link.getAttribute("href")).toBe(`/research/${research.slug}`);
  });
});
