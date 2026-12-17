import { describe, expect, it } from "vitest";

import { DEFAULT_RESEARCH_FILTERS, RESEARCH_CONFIG } from "@/config/research.config";

import { getPublicResearchCatalogue } from "@/content/research/public.server";

import { createResearch } from "@/lib/research/create-research";

import {
  getPublicResearch,
  type PublicResearchRecord,
  type ResearchPublicationContext,
} from "@/lib/research/research-publication";

import {
  filterResearch,
  getFeaturedResearch,
  getRelatedResearch,
  getResearchCatalogueStatistics,
  getResearchCategories,
  getResearchCategory,
  getResearchNavigation,
  getResearchStatusLabel,
  getResearchTechnologies,
  getResearchTechnologyLabel,
  getResearchTypeLabel,
  groupResearchByCategory,
  matchesResearchSearch,
  normalizeResearchFilters,
  normalizeResearchSearch,
  paginateResearch,
  sortResearch,
} from "@/lib/research/research-utils";

import type { ResearchRecord } from "@/types/research";

/* =========================================================
   TEST PUBLICATION CONTEXT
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

function makeResearch(overrides: Partial<ResearchRecord>): ResearchRecord {
  const base = createResearch({
    id: "research-fixture",

    slug: "research-fixture",

    title: "Synthetic research fixture",

    summary: "Synthetic catalogue research used exclusively for testing.",

    description:
      "This research fixture exists only to test catalogue behaviour. It does not represent an actual research study or scientific outcome.",

    category: "systems-engineering",

    type: "independent",

    status: "proposed",

    publicationStatus: "approved-public",

    verification: "source-reviewed",

    validation: "conceptual-only",

    featured: false,
  });

  return {
    ...base,

    ...overrides,
  };
}

const ALPHA_RESEARCH = makeResearch({
  id: "alpha-research",

  slug: "alpha-research",

  title: "Adaptive Scheduling Research",

  category: "systems-engineering",

  secondaryCategories: ["artificial-intelligence"],

  type: "independent",

  status: "ongoing",

  featured: true,

  displayOrder: 2,

  period: {
    startDate: "2025-04",
  },

  technologies: [
    {
      id: "artificial-intelligence",

      usage: "proposed",

      featured: true,
    },

    {
      id: "machine-learning",

      usage: "examined",

      featured: true,
    },
  ],

  relatedResearchIds: ["delta-research", "draft-research"],
});

const BETA_RESEARCH = makeResearch({
  id: "beta-research",

  slug: "beta-research",

  title: "Battery Sensor Study",

  category: "wearable-technologies",

  secondaryCategories: ["systems-engineering"],

  type: "academic",

  status: "proposed",

  featured: true,

  displayOrder: 1,

  period: {
    startDate: "2026",
  },

  technologies: [
    {
      id: "sensor-technologies",

      usage: "examined",

      featured: true,
    },

    {
      id: "energy-management",

      usage: "proposed",

      featured: false,
    },
  ],
});

const DELTA_RESEARCH = makeResearch({
  id: "delta-research",

  slug: "delta-research",

  title: "Café Data Study",

  category: "cybersecurity",

  type: "undergraduate-dissertation",

  status: "ongoing",

  featured: false,

  displayOrder: 0,

  lastUpdated: "2026-11-01",

  technologies: [
    {
      id: "data-fragmentation",

      usage: "examined",

      featured: true,
    },

    {
      id: "authenticated-encryption",

      usage: "examined",

      featured: true,
    },
  ],
});

const GAMMA_RESEARCH = makeResearch({
  id: "gamma-research",

  slug: "gamma-research",

  title: "Digital Housing Analysis",

  category: "augmented-reality",

  secondaryCategories: ["artificial-intelligence"],

  type: "independent",

  status: "completed",

  featured: false,

  displayOrder: 3,

  technologies: [
    {
      id: "augmented-reality",

      usage: "proposed",

      featured: true,
    },

    {
      id: "artificial-intelligence",

      usage: "examined",

      featured: false,
    },
  ],
});

const UNRELATED_RESEARCH = makeResearch({
  id: "unrelated-research",

  slug: "unrelated-research",

  title: "Unrelated Interaction Study",

  category: "human-centred-computing",

  type: "professional",

  status: "archived",

  featured: false,

  displayOrder: 4,

  technologies: [
    {
      id: "human-centred-design",

      usage: "examined",

      featured: false,
    },
  ],
});

const DRAFT_RESEARCH = makeResearch({
  id: "draft-research",

  slug: "draft-research",

  title: "Private Zebra Research",

  category: "cryptography",

  publicationStatus: "draft",

  featured: true,
});

const INTERNAL_TEST_RECORDS = [
  GAMMA_RESEARCH,

  ALPHA_RESEARCH,

  UNRELATED_RESEARCH,

  DELTA_RESEARCH,

  BETA_RESEARCH,

  DRAFT_RESEARCH,
];

/*
 * Never pass raw internal fixture records directly
 * into the public catalogue utilities.
 */

const PUBLIC_TEST_RECORDS = getPublicResearch(
  INTERNAL_TEST_RECORDS,

  TEST_CONTEXT,
);

/* =========================================================
   TEST HELPERS
   ========================================================= */

function getIds(records: readonly PublicResearchRecord[]): string[] {
  return records.map((record) => record.id);
}

function getPublicFixture(id: string): PublicResearchRecord {
  const record = PUBLIC_TEST_RECORDS.find((item) => item.id === id);

  if (!record) {
    throw new Error(`Missing public research fixture: ${id}`);
  }

  return record;
}

/* =========================================================
   SEARCH AND FILTER VALIDATION
   ========================================================= */

describe("Public research catalogue search", () => {
  it("RUTIL001 returns the three actual public studies and their catalogue statistics", () => {
    const records = getPublicResearchCatalogue();

    expect(records).toHaveLength(3);
    expect(filterResearch(records)).toHaveLength(3);
    expect(getFeaturedResearch(records)).toHaveLength(3);
    expect(getResearchCategories(records).length).toBeGreaterThan(0);
    expect(getResearchTechnologies(records).length).toBeGreaterThan(0);
    expect(groupResearchByCategory(records)).toHaveLength(3);
    expect(getResearchCatalogueStatistics(records)).toMatchObject({
      totalResearch: 3,
      featuredResearch: 3,
      statusCounts: { proposed: 2, ongoing: 1, completed: 0, paused: 0, archived: 0 },
      typeCounts: { independent: 2, "undergraduate-dissertation": 1 },
    });
  });

  it("RUTIL002 normalizes Unicode, whitespace, case and separators", () => {
    expect(normalizeResearchSearch("  ＡＥＳ–256_GCM \t ")).toBe("aes 256 gcm");

    expect(normalizeResearchSearch("  Machine--Learning   ")).toBe("machine learning");

    expect(normalizeResearchSearch(" \n\t ")).toBe("");
  });

  it("RUTIL003 matches multiple search terms across public record fields", () => {
    const alpha = getPublicFixture("alpha-research");

    expect(matchesResearchSearch(alpha, "adaptive MACHINE-learning ongoing")).toBe(true);

    expect(matchesResearchSearch(alpha, "adaptive unknown-technology")).toBe(false);

    expect(
      getIds(
        filterResearch(PUBLIC_TEST_RECORDS, {
          query: "ＤＡＴＡ－ＦＲＡＧＭＥＮＴＡＴＩＯＮ cybersecurity",
        }),
      ),
    ).toEqual(["delta-research"]);

    expect(
      filterResearch(PUBLIC_TEST_RECORDS, {
        query: "Private Zebra",
      }),
    ).toEqual([]);
  });

  it("RUTIL004 bounds long search queries and supports empty queries", () => {
    const longQuery = "adaptive" + " ".repeat(200) + "unmatchable";

    const normalizedFilters = normalizeResearchFilters({
      query: longQuery,
    });

    expect(normalizedFilters.query.length).toBe(RESEARCH_CONFIG.searchMaxLength);

    const alpha = getPublicFixture("alpha-research");

    expect(matchesResearchSearch(alpha, longQuery)).toBe(true);

    expect(matchesResearchSearch(alpha, "   ")).toBe(true);
  });

  it("RUTIL005 rejects unsupported filter values and inherited properties", () => {
    expect(
      normalizeResearchFilters({
        query: 123,

        category: "__proto__",

        type: "invalid-type",

        status: "unknown-status",

        technology: "constructor",

        sort: "unsupported-sort",

        featuredOnly: "false",
      }),
    ).toEqual(DEFAULT_RESEARCH_FILTERS);

    expect(normalizeResearchFilters(null)).toEqual(DEFAULT_RESEARCH_FILTERS);

    expect(normalizeResearchFilters([])).toEqual(DEFAULT_RESEARCH_FILTERS);

    const inheritedFilters: unknown = Object.create({
      category: "cybersecurity",

      featuredOnly: true,
    });

    expect(normalizeResearchFilters(inheritedFilters)).toEqual(DEFAULT_RESEARCH_FILTERS);
  });

  it("RUTIL006 preserves supported filter values and configured labels", () => {
    const filters = {
      query: "Data",

      category: "cybersecurity",

      type: "undergraduate-dissertation",

      status: "ongoing",

      technology: "data-fragmentation",

      sort: "alphabetical",

      featuredOnly: true,
    };

    expect(normalizeResearchFilters(filters)).toEqual(filters);

    expect(getResearchCategory("cybersecurity").name).toBe("Cybersecurity");

    expect(getResearchTypeLabel("undergraduate-dissertation")).toBe("Undergraduate Dissertation");

    expect(getResearchStatusLabel("ongoing")).toBe("Ongoing");

    expect(getResearchTechnologyLabel("data-fragmentation")).toBe("Data Fragmentation");
  });
});

/* =========================================================
   COMBINED CATALOGUE FILTERING
   ========================================================= */

describe("Research catalogue filtering", () => {
  it("RUTIL007 supports primary and secondary category filtering", () => {
    expect(
      getIds(
        filterResearch(PUBLIC_TEST_RECORDS, {
          category: "systems-engineering",
        }),
      ),
    ).toEqual(["beta-research", "alpha-research"]);

    expect(
      getIds(
        filterResearch(PUBLIC_TEST_RECORDS, {
          category: "artificial-intelligence",
        }),
      ),
    ).toEqual(["alpha-research", "gamma-research"]);
  });

  it("RUTIL008 supports research type, status and technology filters", () => {
    expect(
      getIds(
        filterResearch(PUBLIC_TEST_RECORDS, {
          type: "undergraduate-dissertation",
        }),
      ),
    ).toEqual(["delta-research"]);

    expect(
      getIds(
        filterResearch(PUBLIC_TEST_RECORDS, {
          status: "completed",
        }),
      ),
    ).toEqual(["gamma-research"]);

    expect(
      getIds(
        filterResearch(PUBLIC_TEST_RECORDS, {
          technology: "artificial-intelligence",
        }),
      ),
    ).toEqual(["alpha-research", "gamma-research"]);

    expect(
      getIds(
        filterResearch(PUBLIC_TEST_RECORDS, {
          technology: "energy-management",
        }),
      ),
    ).toEqual(["beta-research"]);
  });

  it("RUTIL009 combines all active criteria with AND logic", () => {
    const result = filterResearch(PUBLIC_TEST_RECORDS, {
      query: "adaptive machine-learning",

      category: "artificial-intelligence",

      type: "independent",

      status: "ongoing",

      technology: "machine-learning",

      featuredOnly: true,

      sort: "alphabetical",
    });

    expect(getIds(result)).toEqual(["alpha-research"]);

    expect(
      filterResearch(PUBLIC_TEST_RECORDS, {
        category: "cybersecurity",

        status: "completed",
      }),
    ).toEqual([]);

    expect(
      filterResearch(PUBLIC_TEST_RECORDS, {
        category: "cryptography",
      }),
    ).toEqual([]);
  });
});

/* =========================================================
   RESEARCH SORTING
   ========================================================= */

describe("Deterministic research sorting", () => {
  it("RUTIL010 sorts featured records first with stable display order", () => {
    expect(getIds(sortResearch(PUBLIC_TEST_RECORDS, "featured"))).toEqual([
      "beta-research",

      "alpha-research",

      "delta-research",

      "gamma-research",

      "unrelated-research",
    ]);
  });

  it("RUTIL011 sorts alphabetically with deterministic identifier tie-breaking", () => {
    expect(getIds(sortResearch(PUBLIC_TEST_RECORDS, "alphabetical"))).toEqual([
      "alpha-research",

      "beta-research",

      "delta-research",

      "gamma-research",

      "unrelated-research",
    ]);

    const tiedRecords = getPublicResearch(
      [
        makeResearch({
          id: "zeta-research",

          slug: "zeta-research",

          title: "Identical Research Title",
        }),

        makeResearch({
          id: "eta-research",

          slug: "eta-research",

          title: "Identical Research Title",
        }),
      ],
      TEST_CONTEXT,
    );

    expect(getIds(sortResearch(tiedRecords, "alphabetical"))).toEqual([
      "eta-research",

      "zeta-research",
    ]);
  });

  it("RUTIL012 sorts known research dates before unknown dates", () => {
    expect(getIds(sortResearch(PUBLIC_TEST_RECORDS, "newest"))).toEqual([
      "delta-research",

      "beta-research",

      "alpha-research",

      "gamma-research",

      "unrelated-research",
    ]);

    expect(getPublicFixture("beta-research").period?.startDate).toBe("2026");
  });

  it("RUTIL013 respects configured category and status ordering", () => {
    expect(getIds(sortResearch(PUBLIC_TEST_RECORDS, "category"))).toEqual([
      "beta-research",

      "delta-research",

      "gamma-research",

      "unrelated-research",

      "alpha-research",
    ]);

    expect(getIds(sortResearch(PUBLIC_TEST_RECORDS, "status"))).toEqual([
      "delta-research",

      "alpha-research",

      "beta-research",

      "gamma-research",

      "unrelated-research",
    ]);
  });
});

/* =========================================================
   CATALOGUE GROUPING, OPTIONS AND STATISTICS
   ========================================================= */

describe("Research catalogue grouping and statistics", () => {
  it("RUTIL014 groups records only by primary category without duplication", () => {
    const groups = groupResearchByCategory(PUBLIC_TEST_RECORDS);

    expect(groups.map((group) => group.category)).toEqual([
      "wearable-technologies",

      "cybersecurity",

      "augmented-reality",

      "human-centred-computing",

      "systems-engineering",
    ]);

    expect(groups.reduce((total, group) => total + group.count, 0)).toBe(
      PUBLIC_TEST_RECORDS.length,
    );

    expect(new Set(groups.flatMap((group) => getIds(group.research))).size).toBe(
      PUBLIC_TEST_RECORDS.length,
    );
  });

  it("RUTIL015 includes secondary categories in available filter options", () => {
    const categories = getResearchCategories(PUBLIC_TEST_RECORDS);

    expect(categories).toHaveLength(6);

    expect(categories.find((category) => category.id === "artificial-intelligence")).toEqual({
      id: "artificial-intelligence",

      name: "Artificial Intelligence",

      count: 2,
    });

    expect(categories.find((category) => category.id === "systems-engineering")?.count).toBe(2);

    expect(categories.some((category) => category.id === "cryptography")).toBe(false);
  });

  it("RUTIL016 returns distinct public technology options and accurate counts", () => {
    const technologies = getResearchTechnologies(PUBLIC_TEST_RECORDS);

    expect(technologies).toHaveLength(8);

    expect(technologies.find((technology) => technology.id === "artificial-intelligence")).toEqual({
      id: "artificial-intelligence",

      name: "Artificial Intelligence",

      count: 2,
    });

    expect(technologies.find((technology) => technology.id === "energy-management")?.count).toBe(1);

    const names = technologies.map((technology) => technology.name);

    expect(names).toEqual(
      [...names].sort((first, second) =>
        first.localeCompare(second, "en", {
          sensitivity: "base",
        }),
      ),
    );
  });

  it("RUTIL017 reports public record, status, type and distinct classification totals", () => {
    expect(getResearchCatalogueStatistics(PUBLIC_TEST_RECORDS)).toEqual({
      totalResearch: 5,

      featuredResearch: 2,

      totalCategories: 6,

      totalTechnologies: 8,

      statusCounts: {
        proposed: 1,
        ongoing: 2,
        completed: 1,
        paused: 0,
        archived: 1,
      },

      typeCounts: {
        independent: 2,
        "undergraduate-dissertation": 1,
        "postgraduate-research": 0,
        academic: 1,
        collaborative: 0,
        professional: 1,
      },
    });
  });
});

/* =========================================================
   FEATURED AND RELATED RESEARCH
   ========================================================= */

describe("Featured and related public research", () => {
  it("RUTIL018 selects featured research and safely normalizes limits", () => {
    expect(getIds(getFeaturedResearch(PUBLIC_TEST_RECORDS))).toEqual([
      "beta-research",

      "alpha-research",
    ]);

    expect(getIds(getFeaturedResearch(PUBLIC_TEST_RECORDS, 1.9))).toEqual(["beta-research"]);

    for (const limit of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(getFeaturedResearch(PUBLIC_TEST_RECORDS, limit)).toEqual([]);
    }
  });

  it("RUTIL019 prioritizes explicit related research over thematic similarity", () => {
    expect(getIds(getRelatedResearch(PUBLIC_TEST_RECORDS, "alpha-research", 10))).toEqual([
      "delta-research",

      "gamma-research",

      "beta-research",
    ]);
  });

  it("RUTIL020 respects incoming relationships, exclusions and related record limits", () => {
    expect(getIds(getRelatedResearch(PUBLIC_TEST_RECORDS, "delta-research"))).toEqual([
      "alpha-research",
    ]);

    expect(getIds(getRelatedResearch(PUBLIC_TEST_RECORDS, "alpha-research", 1))).toEqual([
      "delta-research",
    ]);

    expect(getRelatedResearch(PUBLIC_TEST_RECORDS, "draft-research")).toEqual([]);

    expect(getRelatedResearch(PUBLIC_TEST_RECORDS, "unknown-research")).toEqual([]);

    expect(getRelatedResearch(PUBLIC_TEST_RECORDS, "unrelated-research")).toEqual([]);

    expect(getRelatedResearch(PUBLIC_TEST_RECORDS, "alpha-research", -5)).toEqual([]);
  });
});

/* =========================================================
   NAVIGATION AND PAGINATION
   ========================================================= */

describe("Research navigation and pagination", () => {
  it("RUTIL021 resolves previous and next research without wrapping", () => {
    const first = getResearchNavigation(PUBLIC_TEST_RECORDS, "beta-research");

    expect(first.previous).toBeUndefined();

    expect(first.next?.id).toBe("alpha-research");

    const middle = getResearchNavigation(PUBLIC_TEST_RECORDS, "delta-research");

    expect(middle.previous?.id).toBe("alpha-research");

    expect(middle.next?.id).toBe("gamma-research");

    const last = getResearchNavigation(PUBLIC_TEST_RECORDS, "unrelated-research");

    expect(last.previous?.id).toBe("gamma-research");

    expect(last.next).toBeUndefined();

    expect(getResearchNavigation(PUBLIC_TEST_RECORDS, "draft-research")).toEqual({});
  });

  it("RUTIL022 paginates sorted results and clamps out-of-range pages", () => {
    const records = sortResearch(PUBLIC_TEST_RECORDS, "featured");

    const first = paginateResearch(records, 1, 2);

    expect(getIds(first.items)).toEqual(["beta-research", "alpha-research"]);

    expect(first.totalItems).toBe(5);

    expect(first.totalPages).toBe(3);

    expect(first.pageSize).toBe(2);

    expect(first.hasPreviousPage).toBe(false);

    expect(first.hasNextPage).toBe(true);

    const second = paginateResearch(records, 2, 2);

    expect(getIds(second.items)).toEqual(["delta-research", "gamma-research"]);

    expect(second.hasPreviousPage).toBe(true);

    expect(second.hasNextPage).toBe(true);

    const finalPage = paginateResearch(records, 100, 2);

    expect(finalPage.page).toBe(3);

    expect(getIds(finalPage.items)).toEqual(["unrelated-research"]);

    expect(finalPage.hasPreviousPage).toBe(true);

    expect(finalPage.hasNextPage).toBe(false);
  });

  it("RUTIL023 safely handles invalid pagination input and empty catalogues", () => {
    const invalid = paginateResearch(PUBLIC_TEST_RECORDS, -10, 0);

    expect(invalid.page).toBe(1);

    expect(invalid.pageSize).toBe(RESEARCH_CONFIG.researchPerPage);

    const nonFinite = paginateResearch(PUBLIC_TEST_RECORDS, Number.NaN, Number.POSITIVE_INFINITY);

    expect(nonFinite.page).toBe(1);

    expect(nonFinite.pageSize).toBe(RESEARCH_CONFIG.researchPerPage);

    const fractional = paginateResearch(PUBLIC_TEST_RECORDS, 2.9, 2.9);

    expect(fractional.page).toBe(2);

    expect(fractional.pageSize).toBe(2);

    expect(paginateResearch([], 5, 2)).toEqual({
      items: [],

      page: 1,

      pageSize: 2,

      totalItems: 0,

      totalPages: 0,

      hasPreviousPage: false,

      hasNextPage: false,
    });
  });
});

/* =========================================================
   SOURCE DATA IMMUTABILITY
   ========================================================= */

describe("Research catalogue immutability", () => {
  it("RUTIL024 preserves the original public catalogue across all utility operations", () => {
    const originalSnapshot = JSON.stringify(PUBLIC_TEST_RECORDS);

    const originalIds = getIds(PUBLIC_TEST_RECORDS);

    sortResearch(PUBLIC_TEST_RECORDS, "alphabetical");

    filterResearch(PUBLIC_TEST_RECORDS, {
      category: "cybersecurity",
    });

    groupResearchByCategory(PUBLIC_TEST_RECORDS);

    getResearchCategories(PUBLIC_TEST_RECORDS);

    getResearchTechnologies(PUBLIC_TEST_RECORDS);

    getResearchCatalogueStatistics(PUBLIC_TEST_RECORDS);

    getRelatedResearch(PUBLIC_TEST_RECORDS, "alpha-research");

    getResearchNavigation(PUBLIC_TEST_RECORDS, "alpha-research");

    paginateResearch(PUBLIC_TEST_RECORDS, 1, 2);

    expect(getIds(PUBLIC_TEST_RECORDS)).toEqual(originalIds);

    expect(JSON.stringify(PUBLIC_TEST_RECORDS)).toBe(originalSnapshot);

    expect(Object.isFrozen(PUBLIC_TEST_RECORDS)).toBe(true);

    expect(PUBLIC_TEST_RECORDS.every((record) => Object.isFrozen(record))).toBe(true);

    const sortedCopy = sortResearch(PUBLIC_TEST_RECORDS);

    sortedCopy.reverse();

    expect(getIds(PUBLIC_TEST_RECORDS)).toEqual(originalIds);
  });
});
