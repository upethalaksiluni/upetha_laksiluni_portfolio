import { describe, expect, it } from "vitest";

import { PROJECTS } from "@/content/projects";
import { PROFESSIONAL_SKILLS } from "@/content/skills";
import { PLANNED_SKILLS } from "@/content/skills-roadmap";
import { RESEARCH_RECORDS } from "@/content/research";

import { createResearch } from "@/lib/research/create-research";

import {
  createResearchCatalogue,
  ResearchCollectionValidationError,
  validateResearchCollection,
  type ResearchCollectionValidationResult,
  type ResearchRelationshipCatalogue,
} from "@/lib/research/research-collection";

import type {
  ResearchDocument,
  ResearchEvidence,
  ResearchFinding,
  ResearchImage,
  ResearchRecord,
  ResearchReference,
  ResearchSection,
  ResearchTechnology,
} from "@/types/research";

/* =========================================================
   TEST RELATIONSHIP CATALOGUES
   ========================================================= */

const EMPTY_RELATIONSHIP_CATALOGUE: ResearchRelationshipCatalogue = {
  projectIds: [],
  skillIds: [],
};

const TEST_RELATIONSHIP_CATALOGUE: ResearchRelationshipCatalogue = {
  projectIds: ["fixture-project"],
  skillIds: ["fixture-skill", "planned-fixture-skill"],
};

const ACTUAL_RELATIONSHIP_CATALOGUE: ResearchRelationshipCatalogue = {
  projectIds: PROJECTS.map((project) => project.id),

  skillIds: [
    ...PROFESSIONAL_SKILLS.map((skill) => skill.id),
    ...PLANNED_SKILLS.map((skill) => skill.id),
  ],
};

/* =========================================================
   SYNTHETIC TEST FIXTURES
   ========================================================= */

const TEST_REFERENCE: ResearchReference = {
  id: "fixture-reference",

  type: "other",

  title: "Synthetic research reference",

  citation: "Synthetic reference used exclusively in research validation unit tests.",

  approval: "pending-review",

  verification: "pending-review",

  displayOrder: 1,
};

const TEST_IMAGE: ResearchImage = {
  id: "fixture-diagram",

  src: "/images/research/collection-fixture/diagram.png",

  alt: "Synthetic conceptual diagram used for unit testing.",

  width: 1200,

  height: 800,

  caption: "Synthetic test fixture, not actual research evidence.",

  kind: "conceptual-diagram",

  approval: "approved",

  verification: "source-reviewed",

  displayOrder: 1,
};

const TEST_DOCUMENT: ResearchDocument = {
  id: "fixture-document",

  title: "Synthetic supporting document",

  type: "supporting-document",

  href: "/documents/research/collection-fixture/summary.pdf",

  mediaType: "application/pdf",

  source: "local",

  approval: "approved",

  verification: "source-reviewed",

  allowPreview: true,

  allowDownload: false,

  displayOrder: 1,
};

const TEST_EVIDENCE: ResearchEvidence = {
  id: "fixture-evidence",

  type: "research-documentation",

  title: "Synthetic evidence record",

  description: "Synthetic evidence metadata used exclusively to validate research relationships.",

  referenceIds: ["fixture-reference"],

  documentIds: ["fixture-document"],

  imageIds: ["fixture-diagram"],

  approval: "pending-review",

  verification: "source-reviewed",

  displayOrder: 1,
};

const TEST_SECTION: ResearchSection = {
  id: "fixture-section",

  title: "Synthetic literature section",

  description: "Synthetic literature overview used exclusively for collection integrity testing.",

  referenceIds: ["fixture-reference"],

  evidenceIds: ["fixture-evidence"],

  displayOrder: 1,
};

const TEST_FINDING: ResearchFinding = {
  id: "fixture-finding",

  title: "Synthetic conceptual observation",

  description:
    "Synthetic conceptual observation for testing only. No actual research result is claimed.",

  validation: "conceptual-only",

  verification: "pending-review",

  approval: "pending-review",

  referenceIds: ["fixture-reference"],

  evidenceIds: ["fixture-evidence"],

  displayOrder: 1,
};

const TEST_TECHNOLOGY: ResearchTechnology = {
  id: "artificial-intelligence",

  usage: "proposed",

  featured: false,
};

/* =========================================================
   TEST HELPERS
   ========================================================= */

function makeResearch(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  const base = createResearch({
    id: "collection-fixture",

    slug: "collection-fixture",

    title: "Synthetic research collection fixture",

    summary:
      "A test-only research record used to verify catalogue integrity and relationship validation.",

    description:
      "This synthetic record exists only in the unit testing environment and does not represent a real research project or scientific finding.",

    category: "systems-engineering",

    type: "independent",

    status: "proposed",

    verification: "source-reviewed",

    validation: "conceptual-only",
  });

  return {
    ...base,
    ...overrides,
  };
}

function makeCompleteFixture(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  return makeResearch({
    references: [{ ...TEST_REFERENCE }],

    documents: [{ ...TEST_DOCUMENT }],

    gallery: [{ ...TEST_IMAGE }],

    evidence: [
      {
        ...TEST_EVIDENCE,
        referenceIds: [...TEST_EVIDENCE.referenceIds],
        documentIds: [...TEST_EVIDENCE.documentIds],
        imageIds: [...TEST_EVIDENCE.imageIds],
      },
    ],

    literatureOverview: [
      {
        ...TEST_SECTION,
        referenceIds: [...TEST_SECTION.referenceIds],
        evidenceIds: [...TEST_SECTION.evidenceIds],
      },
    ],

    findings: [
      {
        ...TEST_FINDING,
        referenceIds: [...TEST_FINDING.referenceIds],
        evidenceIds: [...TEST_FINDING.evidenceIds],
      },
    ],

    methodology: {
      approach: "conceptual-design",

      summary: "A synthetic methodology used exclusively for relationship validation.",

      referenceIds: ["fixture-reference"],

      evidenceIds: ["fixture-evidence"],
    },

    conceptualFramework: {
      title: "Synthetic conceptual framework",

      description:
        "A synthetic conceptual framework used exclusively in the unit testing environment.",

      diagramIds: ["fixture-diagram"],

      referenceIds: ["fixture-reference"],

      evidenceIds: ["fixture-evidence"],
    },

    seo: {
      keywords: ["Synthetic Research"],

      socialImageId: "fixture-diagram",

      indexable: false,
    },

    ...overrides,
  });
}

function expectIssue(result: ResearchCollectionValidationResult, code: string, path: string): void {
  expect(result.success).toBe(false);

  if (result.success) {
    throw new Error("Expected research collection validation to fail.");
  }

  expect(result.issues.some((issue) => issue.code === code && issue.path.join(".") === path)).toBe(
    true,
  );
}

function expectValid(result: ResearchCollectionValidationResult): void {
  if (!result.success) {
    throw new Error(
      `Unexpected research collection validation issues:\n${JSON.stringify(
        result.issues,
        null,
        2,
      )}`,
    );
  }

  expect(result.success).toBe(true);
}

/* =========================================================
   COLLECTION VALIDATION TESTS
   ========================================================= */

describe("Research collection integrity", () => {
  it("RCOL001 validates the actual registered research catalogue", () => {
    const result = validateResearchCollection(RESEARCH_RECORDS, ACTUAL_RELATIONSHIP_CATALOGUE);

    expectValid(result);

    expect(RESEARCH_RECORDS).toHaveLength(3);

    expect(RESEARCH_RECORDS.every((record) => record.publicationStatus === "draft")).toBe(true);

    const dissertation = RESEARCH_RECORDS.find(
      (record) => record.id === "decoy-stego-cryptography",
    );

    expect(dissertation).toBeDefined();

    expect(
      dissertation?.technologies.some((technology) => technology.id === "data-fragmentation"),
    ).toBe(true);
  });

  it("RCOL002 rejects non-array collection inputs and accepts an empty catalogue", () => {
    const invalidInputs: unknown[] = [null, undefined, {}, "invalid-collection", 123];

    for (const input of invalidInputs) {
      const result = validateResearchCollection(input, EMPTY_RELATIONSHIP_CATALOGUE);

      expectIssue(result, "invalid-collection", "");
    }

    expectValid(validateResearchCollection([], EMPTY_RELATIONSHIP_CATALOGUE));
  });

  it("RCOL003 preserves the original index of invalid records", () => {
    const result = validateResearchCollection(
      [
        makeResearch(),
        {
          id: "incomplete-record",
        },
      ],
      EMPTY_RELATIONSHIP_CATALOGUE,
    );

    expect(result.success).toBe(false);

    if (result.success) {
      throw new Error("Expected an invalid record to be rejected.");
    }

    expect(result.issues.length).toBeGreaterThan(0);

    expect(result.issues.every((issue) => issue.path[0] === "1")).toBe(true);
  });

  it("RCOL004 rejects duplicate research IDs and canonical slugs", () => {
    const result = validateResearchCollection(
      [makeResearch(), makeResearch()],
      EMPTY_RELATIONSHIP_CATALOGUE,
    );

    expectIssue(result, "duplicate-research-id", "1.id");

    expectIssue(result, "duplicate-research-slug", "1.slug");
  });

  it("RCOL005 rejects duplicate categories and technology identifiers", () => {
    const record = makeResearch({
      secondaryCategories: [
        "systems-engineering",
        "human-centred-computing",
        "human-centred-computing",
      ],

      technologies: [{ ...TEST_TECHNOLOGY }, { ...TEST_TECHNOLOGY }],
    });

    const result = validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE);

    expectIssue(result, "duplicate-primary-category", "0.secondaryCategories.0");

    expectIssue(result, "duplicate-identifier", "0.secondaryCategories.2");

    expectIssue(result, "duplicate-identifier", "0.technologies.1.id");
  });

  it("RCOL006 rejects duplicate identifiers in nested research collections", () => {
    const record = makeCompleteFixture({
      references: [{ ...TEST_REFERENCE }, { ...TEST_REFERENCE }],

      documents: [{ ...TEST_DOCUMENT }, { ...TEST_DOCUMENT }],

      evidence: [{ ...TEST_EVIDENCE }, { ...TEST_EVIDENCE }],

      literatureOverview: [{ ...TEST_SECTION }, { ...TEST_SECTION }],

      findings: [{ ...TEST_FINDING }, { ...TEST_FINDING }],
    });

    const result = validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE);

    const collections = ["references", "documents", "evidence", "literatureOverview", "findings"];

    for (const collection of collections) {
      expectIssue(result, "duplicate-identifier", `0.${collection}.1.id`);
    }
  });

  it("RCOL007 rejects duplicate image IDs shared by the cover and gallery", () => {
    const record = makeCompleteFixture({
      coverImage: {
        ...TEST_IMAGE,
      },

      gallery: [
        {
          ...TEST_IMAGE,
        },
      ],
    });

    const result = validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE);

    expectIssue(result, "duplicate-identifier", "0.gallery.0.id");
  });

  it("RCOL008 accepts valid reciprocal research relationships", () => {
    const firstRecord = makeResearch({
      id: "first-research",

      slug: "first-research",

      relatedResearchIds: ["second-research"],
    });

    const secondRecord = makeResearch({
      id: "second-research",

      slug: "second-research",

      relatedResearchIds: ["first-research"],
    });

    expectValid(
      validateResearchCollection([firstRecord, secondRecord], EMPTY_RELATIONSHIP_CATALOGUE),
    );
  });

  it("RCOL009 rejects unresolved, duplicate and self-referential research relationships", () => {
    const record = makeResearch({
      relatedResearchIds: ["collection-fixture", "missing-research", "missing-research"],
    });

    const result = validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE);

    expectIssue(result, "self-relationship", "0.relatedResearchIds.0");

    expectIssue(result, "unresolved-relationship", "0.relatedResearchIds.1");

    expectIssue(result, "duplicate-identifier", "0.relatedResearchIds.2");
  });

  it("RCOL010 accepts registered project and skill relationships", () => {
    const record = makeResearch({
      relatedProjectIds: ["fixture-project"],

      relatedSkillIds: ["fixture-skill", "planned-fixture-skill"],

      technologies: [
        {
          ...TEST_TECHNOLOGY,
          relatedSkillId: "fixture-skill",
        },
      ],
    });

    expectValid(validateResearchCollection([record], TEST_RELATIONSHIP_CATALOGUE));
  });

  it("RCOL011 rejects invalid external relationships and duplicate external IDs", () => {
    const record = makeResearch({
      relatedProjectIds: ["missing-project", "missing-project"],

      relatedSkillIds: ["missing-skill", "missing-skill"],

      technologies: [
        {
          ...TEST_TECHNOLOGY,
          relatedSkillId: "unknown-skill",
        },
      ],
    });

    const result = validateResearchCollection([record], TEST_RELATIONSHIP_CATALOGUE);

    expectIssue(result, "unresolved-relationship", "0.relatedProjectIds.0");

    expectIssue(result, "duplicate-identifier", "0.relatedProjectIds.1");

    expectIssue(result, "unresolved-relationship", "0.relatedSkillIds.0");

    expectIssue(result, "duplicate-identifier", "0.relatedSkillIds.1");

    expectIssue(result, "unresolved-relationship", "0.technologies.0.relatedSkillId");
  });

  it("RCOL012 accepts correctly resolved supporting evidence relationships", () => {
    const record = makeCompleteFixture();

    expectValid(validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE));
  });

  it("RCOL013 rejects unresolved and duplicate supporting evidence relationships", () => {
    const record = makeCompleteFixture({
      evidence: [
        {
          ...TEST_EVIDENCE,

          referenceIds: ["missing-reference", "missing-reference"],

          documentIds: ["missing-document", "missing-document"],

          imageIds: ["missing-image", "missing-image"],
        },
      ],
    });

    const result = validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE);

    for (const field of ["referenceIds", "documentIds", "imageIds"]) {
      expectIssue(result, "unresolved-relationship", `0.evidence.0.${field}.0`);

      expectIssue(result, "duplicate-identifier", `0.evidence.0.${field}.1`);
    }
  });

  it("RCOL014 validates methodology, literature, framework and finding relationships", () => {
    const record = makeCompleteFixture({
      methodology: {
        approach: "conceptual-design",

        summary: "Synthetic methodology with invalid relationships.",

        referenceIds: ["missing-reference"],

        evidenceIds: ["missing-evidence"],
      },

      literatureOverview: [
        {
          ...TEST_SECTION,

          referenceIds: ["missing-reference"],

          evidenceIds: ["missing-evidence"],
        },
      ],

      conceptualFramework: {
        title: "Synthetic framework",

        description: "A synthetic framework with invalid supporting relationships.",

        diagramIds: ["fixture-diagram"],

        referenceIds: ["missing-reference"],

        evidenceIds: ["missing-evidence"],
      },

      findings: [
        {
          ...TEST_FINDING,

          referenceIds: ["missing-reference"],

          evidenceIds: ["missing-evidence"],
        },
      ],
    });

    const result = validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE);

    const sections = ["methodology", "literatureOverview.0", "conceptualFramework", "findings.0"];

    for (const section of sections) {
      expectIssue(result, "unresolved-relationship", `0.${section}.referenceIds.0`);

      expectIssue(result, "unresolved-relationship", `0.${section}.evidenceIds.0`);
    }
  });

  it("RCOL015 rejects missing, unapproved and incorrectly classified diagrams", () => {
    const record = makeCompleteFixture({
      gallery: [
        {
          ...TEST_IMAGE,

          kind: "photograph",
        },

        {
          ...TEST_IMAGE,

          id: "pending-diagram",

          src: "/images/research/collection-fixture/pending-diagram.png",

          approval: "pending-review",

          verification: "pending-review",
        },
      ],

      conceptualFramework: {
        title: "Synthetic framework",

        description: "A synthetic framework with invalid diagram relationships.",

        diagramIds: ["fixture-diagram", "pending-diagram", "missing-diagram"],

        referenceIds: [],
        evidenceIds: [],
      },
    });

    const result = validateResearchCollection([record], EMPTY_RELATIONSHIP_CATALOGUE);

    expectIssue(result, "invalid-diagram-kind", "0.conceptualFramework.diagramIds.0");

    expectIssue(result, "unapproved-diagram", "0.conceptualFramework.diagramIds.1");

    expectIssue(result, "unresolved-relationship", "0.conceptualFramework.diagramIds.2");
  });

  it("RCOL016 validates approved social-image relationships", () => {
    const valid = makeCompleteFixture();

    expectValid(validateResearchCollection([valid], EMPTY_RELATIONSHIP_CATALOGUE));

    const missingImage = makeCompleteFixture({
      seo: {
        keywords: [],
        socialImageId: "missing-image",
        indexable: false,
      },
    });

    expectIssue(
      validateResearchCollection([missingImage], EMPTY_RELATIONSHIP_CATALOGUE),
      "unresolved-relationship",
      "0.seo.socialImageId",
    );

    const unapprovedImage = makeResearch({
      gallery: [
        {
          ...TEST_IMAGE,
          approval: "pending-review",
          verification: "pending-review",
        },
      ],

      seo: {
        keywords: [],
        socialImageId: "fixture-diagram",
        indexable: false,
      },
    });

    expectIssue(
      validateResearchCollection([unapprovedImage], EMPTY_RELATIONSHIP_CATALOGUE),
      "unapproved-social-image",
      "0.seo.socialImageId",
    );
  });
});

/* =========================================================
   CATALOGUE REGISTRATION TESTS
   ========================================================= */

describe("Validated research catalogue registration", () => {
  it("RCOL017 fails registration when the collection contains invalid records", () => {
    const invalidRecords = [makeResearch(), makeResearch()];

    expect(() => createResearchCatalogue(invalidRecords, EMPTY_RELATIONSHIP_CATALOGUE)).toThrow(
      ResearchCollectionValidationError,
    );

    try {
      createResearchCatalogue(invalidRecords, EMPTY_RELATIONSHIP_CATALOGUE);

      throw new Error("Invalid research catalogue was unexpectedly registered.");
    } catch (error) {
      expect(error).toBeInstanceOf(ResearchCollectionValidationError);

      if (error instanceof ResearchCollectionValidationError) {
        expect(error.issues.some((issue) => issue.code === "duplicate-research-id")).toBe(true);
      }
    }
  });

  it("RCOL018 deeply freezes registered research data without freezing caller input", () => {
    const input = [makeCompleteFixture()];

    const registered = createResearchCatalogue(input, EMPTY_RELATIONSHIP_CATALOGUE);

    const record = registered[0];

    if (!record) {
      throw new Error("Expected one registered research record.");
    }

    expect(registered).not.toBe(input);

    expect(record).not.toBe(input[0]);

    expect(Object.isFrozen(registered)).toBe(true);

    expect(Object.isFrozen(record)).toBe(true);

    expect(Object.isFrozen(record.references)).toBe(true);

    expect(Object.isFrozen(record.references[0])).toBe(true);

    expect(Object.isFrozen(record.gallery)).toBe(true);

    expect(Object.isFrozen(record.gallery[0])).toBe(true);

    expect(Object.isFrozen(record.evidence)).toBe(true);

    expect(Object.isFrozen(record.evidence[0]?.referenceIds)).toBe(true);

    expect(Object.isFrozen(record.seo)).toBe(true);

    expect(Object.isFrozen(record.seo.keywords)).toBe(true);

    expect(Object.isFrozen(input)).toBe(false);

    expect(Object.isFrozen(input[0])).toBe(false);

    expect(Object.isFrozen(RESEARCH_RECORDS)).toBe(true);

    expect(RESEARCH_RECORDS.every((item) => Object.isFrozen(item))).toBe(true);
  });
});
