import { describe, expect, it } from "vitest";

import { RESEARCH_RECORDS } from "@/content/research";
import { getPublicResearchCatalogue } from "@/content/research/public.server";

import { createResearch } from "@/lib/research/create-research";

import { ResearchCollectionValidationError } from "@/lib/research/research-collection";

import {
  findPublicResearchBySlug,
  getIndexableResearch,
  getPublicResearch,
  isPublicResearch,
  type PublicResearchRecord,
  type ResearchPublicationContext,
} from "@/lib/research/research-publication";

import { validateResearchRecord } from "@/lib/research/research-validation";

import type {
  ResearchDocument,
  ResearchEvidence,
  ResearchFinding,
  ResearchImage,
  ResearchRecord,
  ResearchReference,
} from "@/types/research";

/* =========================================================
   SYNTHETIC PUBLICATION CONTEXT
   ========================================================= */

const TEST_CONTEXT: ResearchPublicationContext = {
  projectIds: ["visible-project", "hidden-project"],
  skillIds: ["visible-skill", "planned-skill"],
  publicProjectIds: ["visible-project"],
  publicSkillIds: ["visible-skill"],
};

/* =========================================================
   TEST REFERENCES
   ========================================================= */

const APPROVED_REFERENCE: ResearchReference = {
  id: "approved-reference",
  type: "other",
  title: "Synthetic reviewed reference",
  citation: "Synthetic bibliographic record used exclusively for publication testing.",
  approval: "approved",
  verification: "source-reviewed",
  displayOrder: 1,
};

const PENDING_REFERENCE: ResearchReference = {
  ...APPROVED_REFERENCE,
  id: "pending-reference",
  title: "Synthetic pending reference",
  approval: "pending-review",
  verification: "pending-review",
  displayOrder: 2,
};

/* =========================================================
   TEST IMAGES
   ========================================================= */

const APPROVED_IMAGE: ResearchImage = {
  id: "approved-diagram",
  src: "/images/research/public-fixture/diagram.png",
  alt: "Synthetic conceptual diagram for publication tests.",
  width: 1200,
  height: 800,
  caption: "Synthetic image metadata, not actual research evidence.",
  kind: "conceptual-diagram",
  approval: "approved",
  verification: "source-reviewed",
  displayOrder: 1,
};

const PENDING_IMAGE: ResearchImage = {
  ...APPROVED_IMAGE,
  id: "pending-image",
  src: "/images/research/public-fixture/pending.png",
  kind: "conceptual-illustration",
  approval: "pending-review",
  verification: "pending-review",
  displayOrder: 2,
};

/* =========================================================
   TEST DOCUMENTS
   ========================================================= */

const APPROVED_DOCUMENT: ResearchDocument = {
  id: "approved-document",
  title: "Synthetic supporting document",
  type: "supporting-document",
  href: "/documents/research/public-fixture/approved.pdf",
  mediaType: "application/pdf",
  source: "local",
  approval: "approved",
  verification: "source-reviewed",
  allowPreview: true,
  allowDownload: false,
  displayOrder: 1,
};

const PENDING_DOCUMENT: ResearchDocument = {
  ...APPROVED_DOCUMENT,
  id: "pending-document",
  title: "Synthetic unpublished document",
  href: "/documents/research/public-fixture/pending.pdf",
  approval: "pending-review",
  verification: "pending-review",
  allowPreview: false,
  allowDownload: false,
  displayOrder: 2,
};

/* =========================================================
   TEST EVIDENCE
   ========================================================= */

const APPROVED_EVIDENCE: ResearchEvidence = {
  id: "approved-evidence",
  type: "research-documentation",
  title: "Synthetic reviewed evidence",
  description: "An approved synthetic evidence record used for testing publication filtering.",
  referenceIds: [],
  documentIds: [],
  imageIds: [],
  approval: "approved",
  verification: "source-reviewed",
  displayOrder: 1,
};

const PENDING_EVIDENCE: ResearchEvidence = {
  ...APPROVED_EVIDENCE,
  id: "pending-evidence",
  title: "Synthetic evidence pending publication review",
  approval: "pending-review",
  verification: "source-reviewed",
  displayOrder: 2,
};

/* =========================================================
   TEST FINDINGS
   ========================================================= */

const APPROVED_FINDING: ResearchFinding = {
  id: "approved-finding",
  title: "Synthetic conceptual observation",
  description: "A synthetic observation used to validate public supporting relationships.",
  validation: "conceptual-only",
  verification: "source-reviewed",
  referenceIds: ["approved-reference"],
  evidenceIds: ["approved-evidence"],
  approval: "approved",
  displayOrder: 1,
};

/* =========================================================
   TEST HELPERS
   ========================================================= */

function makeResearch(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  const base = createResearch({
    id: "public-fixture",
    slug: "public-fixture",
    title: "Synthetic public research fixture",
    summary: "A synthetic research record for testing publication eligibility.",
    description:
      "This record exists exclusively in unit tests. It does not represent a real research study or established scientific result.",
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

function makeRichResearch(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  return makeResearch({
    coverImage: {
      ...APPROVED_IMAGE,
      id: "approved-cover",
      src: "/images/research/public-fixture/cover.png",
      kind: "conceptual-illustration",
    },

    gallery: [
      {
        ...APPROVED_IMAGE,
      },
      {
        ...PENDING_IMAGE,
      },
    ],

    documents: [
      {
        ...APPROVED_DOCUMENT,
      },
      {
        ...PENDING_DOCUMENT,
      },
    ],

    references: [
      {
        ...APPROVED_REFERENCE,
      },
      {
        ...PENDING_REFERENCE,
      },
    ],

    evidence: [
      {
        ...APPROVED_EVIDENCE,
        referenceIds: ["approved-reference", "pending-reference"],
        documentIds: ["approved-document", "pending-document"],
        imageIds: ["approved-diagram", "pending-image"],
      },
      {
        ...PENDING_EVIDENCE,
      },
      {
        ...APPROVED_EVIDENCE,
        id: "unavailable-support-evidence",
        referenceIds: ["pending-reference"],
        displayOrder: 3,
      },
    ],

    findings: [
      {
        ...APPROVED_FINDING,
        referenceIds: ["approved-reference", "pending-reference"],
        evidenceIds: ["approved-evidence", "pending-evidence"],
      },
      {
        ...APPROVED_FINDING,
        id: "unsupported-finding",
        referenceIds: ["pending-reference"],
        evidenceIds: ["pending-evidence"],
        displayOrder: 2,
      },
    ],

    methodology: {
      approach: "conceptual-design",
      summary: "Synthetic conceptual methodology for testing publication relationships.",
      referenceIds: ["approved-reference", "pending-reference"],
      evidenceIds: ["approved-evidence", "pending-evidence"],
    },

    literatureOverview: [
      {
        id: "supported-literature",
        title: "Synthetic literature overview",
        description: "A synthetic literature section with reviewed and pending support.",
        referenceIds: ["approved-reference", "pending-reference"],
        evidenceIds: ["approved-evidence", "pending-evidence"],
        displayOrder: 1,
      },
      {
        id: "unavailable-literature",
        title: "Synthetic unavailable literature",
        description:
          "A synthetic literature section without publicly approved supporting references.",
        referenceIds: ["pending-reference"],
        evidenceIds: ["pending-evidence"],
        displayOrder: 2,
      },
    ],

    conceptualFramework: {
      title: "Synthetic conceptual framework",
      description: "A synthetic conceptual framework used exclusively for publication testing.",
      diagramIds: ["approved-diagram"],
      referenceIds: ["approved-reference", "pending-reference"],
      evidenceIds: ["approved-evidence", "pending-evidence"],
    },

    seo: {
      keywords: ["Synthetic Research"],
      socialImageId: "approved-cover",
      indexable: true,
    },

    ...overrides,
  });
}

function projectOne(
  record: ResearchRecord,
  context: ResearchPublicationContext = TEST_CONTEXT,
): PublicResearchRecord {
  const projectedRecords = getPublicResearch([record], context);

  expect(projectedRecords).toHaveLength(1);

  const result = projectedRecords[0];

  if (!result) {
    throw new Error("Expected one public research record.");
  }

  return result;
}

/* =========================================================
   PUBLICATION ELIGIBILITY
   ========================================================= */

describe("Research publication eligibility", () => {
  it("RPUB001 publishes the reviewed public summaries without changing the draft catalogue", () => {
    expect(RESEARCH_RECORDS).toHaveLength(3);
    expect(RESEARCH_RECORDS.every((record) => record.publicationStatus === "draft")).toBe(true);

    const publicRecords = getPublicResearchCatalogue();
    expect(publicRecords.map((record) => record.slug).sort()).toEqual([
      "ar-ai-residential-planning",
      "decoy-stego-cryptography",
      "wearable-ballistic-protection",
    ]);
    expect(publicRecords.every((record) => record.publicationStatus === "approved-public")).toBe(
      true,
    );
    expect(publicRecords.every((record) => record.validation === "conceptual-only")).toBe(true);
    expect(Object.isFrozen(publicRecords)).toBe(true);
  });

  it("RPUB002 excludes draft, pending-review and withdrawn research", () => {
    const approved = makeResearch();

    const draft = makeResearch({
      id: "draft-research",
      slug: "draft-research",
      publicationStatus: "draft",
    });

    const pending = makeResearch({
      id: "pending-research",
      slug: "pending-research",
      publicationStatus: "pending-review",
    });

    const withdrawn = makeResearch({
      id: "withdrawn-research",
      slug: "withdrawn-research",
      publicationStatus: "withdrawn",
    });

    expect(isPublicResearch(approved)).toBe(true);
    expect(isPublicResearch(draft)).toBe(false);
    expect(isPublicResearch(pending)).toBe(false);
    expect(isPublicResearch(withdrawn)).toBe(false);

    const result = getPublicResearch([draft, approved, pending, withdrawn], TEST_CONTEXT);

    expect(result.map((record) => record.id)).toEqual([approved.id]);
  });

  it("RPUB003 permits approved conceptual research with honest self-reported verification", () => {
    const record = makeResearch({
      verification: "self-reported",
      validation: "conceptual-only",
    });

    const result = projectOne(record);

    expect(result.verification).toBe("self-reported");
    expect(result.validation).toBe("conceptual-only");
    expect(result.evidence).toEqual([]);
  });
});

/* =========================================================
   NESTED PUBLICATION FILTERING
   ========================================================= */

describe("Nested research publication filtering", () => {
  it("RPUB004 exposes approved images and documents only", () => {
    const result = projectOne(
      makeRichResearch({
        documents: [
          APPROVED_DOCUMENT,
          PENDING_DOCUMENT,
          {
            ...APPROVED_DOCUMENT,
            id: "disabled-document",
            href: "/documents/research/public-fixture/disabled.pdf",
            allowPreview: false,
            allowDownload: false,
          },
        ],
      }),
    );

    expect(result.coverImage?.id).toBe("approved-cover");

    expect(result.gallery.map((image) => image.id)).toEqual(["approved-diagram"]);

    expect(result.documents.map((document) => document.id)).toEqual(["approved-document"]);
  });

  it("RPUB005 omits pending references and references without reviewed sources", () => {
    const result = projectOne(
      makeResearch({
        references: [
          APPROVED_REFERENCE,
          PENDING_REFERENCE,
          {
            ...APPROVED_REFERENCE,
            id: "self-reported-reference",
            verification: "self-reported",
          },
        ],
      }),
    );

    expect(result.references.map((reference) => reference.id)).toEqual(["approved-reference"]);
  });

  it("RPUB006 removes non-public evidence and unavailable supporting relationships", () => {
    const result = projectOne(makeRichResearch());

    expect(result.evidence.map((item) => item.id)).toEqual(["approved-evidence"]);

    expect(result.evidence[0]?.referenceIds).toEqual(["approved-reference"]);

    expect(result.evidence[0]?.documentIds).toEqual(["approved-document"]);

    expect(result.evidence[0]?.imageIds).toEqual(["approved-diagram"]);
  });

  it("RPUB007 excludes findings without surviving reviewed support", () => {
    const result = projectOne(makeRichResearch());

    expect(result.findings.map((finding) => finding.id)).toEqual(["approved-finding"]);

    expect(result.findings[0]?.referenceIds).toEqual(["approved-reference"]);

    expect(result.findings[0]?.evidenceIds).toEqual(["approved-evidence"]);
  });

  it("RPUB008 omits a non-approved cover while preserving valid SEO eligibility", () => {
    const record = makeResearch({
      coverImage: {
        ...PENDING_IMAGE,
        id: "pending-cover",
      },
      seo: {
        keywords: ["Synthetic Research"],
        indexable: true,
      },
    });

    const result = projectOne(record);

    expect(result.coverImage).toBeUndefined();
    expect(result.seo.socialImageId).toBeUndefined();
    expect(result.seo.indexable).toBe(true);
  });

  it("RPUB009 removes unavailable methodology, literature and framework relationships", () => {
    const result = projectOne(makeRichResearch());

    expect(result.methodology?.referenceIds).toEqual(["approved-reference"]);

    expect(result.methodology?.evidenceIds).toEqual(["approved-evidence"]);

    expect(result.literatureOverview.map((section) => section.id)).toEqual([
      "supported-literature",
    ]);

    expect(result.literatureOverview[0]?.referenceIds).toEqual(["approved-reference"]);

    expect(result.literatureOverview[0]?.evidenceIds).toEqual(["approved-evidence"]);

    expect(result.conceptualFramework?.diagramIds).toEqual(["approved-diagram"]);

    expect(result.conceptualFramework?.referenceIds).toEqual(["approved-reference"]);

    expect(result.conceptualFramework?.evidenceIds).toEqual(["approved-evidence"]);
  });
});

/* =========================================================
   RELATED RECORD PUBLICATION
   ========================================================= */

describe("Public research relationships", () => {
  it("RPUB010 excludes non-public project and skill associations", () => {
    const result = projectOne(
      makeResearch({
        relatedProjectIds: ["visible-project", "hidden-project"],
        relatedSkillIds: ["visible-skill", "planned-skill"],
        technologies: [
          {
            id: "artificial-intelligence",
            usage: "examined",
            relatedSkillId: "visible-skill",
            featured: true,
          },
          {
            id: "machine-learning",
            usage: "proposed",
            relatedSkillId: "planned-skill",
            featured: false,
          },
        ],
      }),
    );

    expect(result.relatedProjectIds).toEqual(["visible-project"]);

    expect(result.relatedSkillIds).toEqual(["visible-skill"]);

    expect(result.technologies[0]?.relatedSkillId).toBe("visible-skill");

    expect(result.technologies[1]?.relatedSkillId).toBeUndefined();
  });

  it("RPUB011 excludes relationships to unpublished or withheld research", () => {
    const first = makeResearch({
      relatedResearchIds: ["second-research", "draft-research", "withheld-research"],
    });

    const second = makeResearch({
      id: "second-research",
      slug: "second-research",
    });

    const draft = makeResearch({
      id: "draft-research",
      slug: "draft-research",
      publicationStatus: "draft",
    });

    const withheld = makeResearch({
      id: "withheld-research",
      slug: "withheld-research",
      validation: "literature-evaluated",
      evidence: [PENDING_EVIDENCE],
    });

    const result = getPublicResearch([first, second, draft, withheld], TEST_CONTEXT);

    expect(result.map((record) => record.id)).toEqual(["public-fixture", "second-research"]);

    expect(result[0]?.relatedResearchIds).toEqual(["second-research"]);
  });
});

/* =========================================================
   SCIENTIFIC PUBLICATION CONSISTENCY
   ========================================================= */

describe("Public scientific validation consistency", () => {
  it("RPUB012 withholds literature-evaluated research without approved reviewed evidence", () => {
    const record = makeResearch({
      validation: "literature-evaluated",
      evidence: [PENDING_EVIDENCE],
    });

    expect(isPublicResearch(record)).toBe(true);

    const result = getPublicResearch([record], TEST_CONTEXT);

    expect(result).toEqual([]);
  });

  it("RPUB013 preserves literature evaluation when its approved reviewed evidence survives", () => {
    const record = makeResearch({
      validation: "literature-evaluated",
      evidence: [APPROVED_EVIDENCE],
    });

    const result = projectOne(record);

    expect(result.validation).toBe("literature-evaluated");

    expect(result.evidence).toHaveLength(1);
  });

  it("RPUB014 withholds experimental research with only unpublished evaluation evidence", () => {
    const record = makeResearch({
      validation: "prototype-evaluated",

      methodology: {
        approach: "primary-data",
        summary: "Synthetic methodology for publication-policy unit tests.",
        referenceIds: [],
        evidenceIds: ["pending-evidence"],
      },

      evidence: [
        {
          ...PENDING_EVIDENCE,
          type: "prototype-documentation",
        },
      ],
    });

    const result = getPublicResearch([record], TEST_CONTEXT);

    expect(result).toEqual([]);
  });

  it("RPUB015 excludes findings that lack their own relevant experimental evidence", () => {
    const record = makeResearch({
      validation: "prototype-evaluated",

      methodology: {
        approach: "primary-data",
        summary: "Synthetic experimental methodology used for unit testing.",
        referenceIds: [],
        evidenceIds: ["prototype-evidence"],
      },

      references: [APPROVED_REFERENCE],

      evidence: [
        APPROVED_EVIDENCE,
        {
          ...APPROVED_EVIDENCE,
          id: "prototype-evidence",
          type: "prototype-documentation",
          displayOrder: 2,
        },
      ],

      findings: [
        {
          ...APPROVED_FINDING,
          id: "unsupported-experimental-finding",
          validation: "prototype-evaluated",
          evidenceIds: ["approved-evidence"],
        },
        {
          ...APPROVED_FINDING,
          id: "supported-experimental-finding",
          validation: "prototype-evaluated",
          evidenceIds: ["prototype-evidence"],
          displayOrder: 2,
        },
      ],
    });

    const result = projectOne(record);

    expect(result.findings.map((finding) => finding.id)).toEqual([
      "supported-experimental-finding",
    ]);
  });

  it("RPUB016 preserves empirical findings supported by approved reviewed evaluation reports", () => {
    const record = makeResearch({
      validation: "empirically-validated",

      methodology: {
        approach: "primary-data",
        summary: "Synthetic empirical methodology used exclusively during unit testing.",
        referenceIds: [],
        evidenceIds: ["evaluation-evidence"],
      },

      evidence: [
        {
          ...APPROVED_EVIDENCE,
          id: "evaluation-evidence",
          type: "evaluation-report",
        },
      ],

      findings: [
        {
          ...APPROVED_FINDING,
          validation: "empirically-validated",
          referenceIds: [],
          evidenceIds: ["evaluation-evidence"],
        },
      ],
    });

    const result = projectOne(record);

    expect(result.validation).toBe("empirically-validated");

    expect(result.findings[0]?.validation).toBe("empirically-validated");

    expect(result.findings[0]?.evidenceIds).toEqual(["evaluation-evidence"]);
  });
});

/* =========================================================
   FAIL-CLOSED PUBLICATION
   ========================================================= */

describe("Fail-closed research publication", () => {
  it("RPUB017 rejects invalid or unsafe internal catalogue records", () => {
    const invalid = makeResearch({
      coverImage: {
        ...APPROVED_IMAGE,
        src: "/images/research/other-research/diagram.png",
      },
    });

    expect(() => getPublicResearch([invalid], TEST_CONTEXT)).toThrow(
      ResearchCollectionValidationError,
    );

    expect(() =>
      getPublicResearch(
        [
          makeResearch({
            verification: "pending-review",
          }),
        ],
        TEST_CONTEXT,
      ),
    ).toThrow(ResearchCollectionValidationError);
  });

  it("RPUB018 fails publication when research identifiers are ambiguous", () => {
    expect(() => getPublicResearch([makeResearch(), makeResearch()], TEST_CONTEXT)).toThrow(
      ResearchCollectionValidationError,
    );
  });

  it("RPUB019 returns deeply frozen public data without mutating internal records", () => {
    const inputRecord = makeRichResearch();

    const originalSnapshot = structuredClone(inputRecord);

    const publicRecords = getPublicResearch([inputRecord], TEST_CONTEXT);

    const result = publicRecords[0];

    if (!result) {
      throw new Error("Expected one projected public research record.");
    }

    expect(inputRecord).toEqual(originalSnapshot);

    expect(inputRecord.gallery).toHaveLength(2);
    expect(inputRecord.documents).toHaveLength(2);
    expect(inputRecord.references).toHaveLength(2);

    expect(Object.isFrozen(inputRecord)).toBe(false);
    expect(Object.isFrozen(publicRecords)).toBe(true);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.gallery)).toBe(true);
    expect(Object.isFrozen(result.gallery[0])).toBe(true);
    expect(Object.isFrozen(result.findings)).toBe(true);
    expect(Object.isFrozen(result.findings[0]?.referenceIds)).toBe(true);

    const serialised = JSON.stringify(publicRecords);

    expect(serialised).not.toContain("pending-document");
    expect(serialised).not.toContain("pending-reference");
    expect(serialised).not.toContain("pending-image");
    expect(serialised).not.toContain("unsupported-finding");
  });
});

/* =========================================================
   PUBLIC ROUTE AND SEO ELIGIBILITY
   ========================================================= */

describe("Research route and indexing eligibility", () => {
  it("RPUB020 resolves canonical public slugs and excludes non-indexable records", () => {
    const indexable = makeRichResearch();

    const noIndex = makeResearch({
      id: "no-index-research",
      slug: "no-index-research",
      seo: {
        keywords: [],
        indexable: false,
      },
    });

    const hidden = makeResearch({
      id: "hidden-research",
      slug: "hidden-research",
      publicationStatus: "draft",
    });

    const records = getPublicResearch([indexable, noIndex, hidden], TEST_CONTEXT);

    const found = findPublicResearchBySlug(records, "public-fixture");

    expect(found?.id).toBe("public-fixture");

    expect(found?.seo.socialImageId).toBe("approved-cover");

    const invalidSlugs: unknown[] = [
      "hidden-research",
      "unknown-research",
      "PUBLIC-FIXTURE",
      " public-fixture",
      "public-fixture/",
      "../public-fixture",
      "public%2dfixture",
      null,
      undefined,
      {},
    ];

    for (const slug of invalidSlugs) {
      expect(findPublicResearchBySlug(records, slug)).toBeUndefined();
    }

    expect(findPublicResearchBySlug(records, "no-index-research")).toBeDefined();

    expect(getIndexableResearch(records).map((record) => record.id)).toEqual(["public-fixture"]);
  });
});

/* =========================================================
   DOI RUNTIME AND PUBLICATION CONSISTENCY
   ========================================================= */

describe("Research DOI validation consistency", () => {
  it("RPUB021 accepts well-formed DOI text and references without a DOI", () => {
    const record = makeResearch({
      references: [
        {
          ...APPROVED_REFERENCE,
          doi: "10.1234/fixture",
        },
        {
          ...APPROVED_REFERENCE,
          id: "reference-without-doi",
          displayOrder: 2,
        },
      ],
    });

    const validationResult = validateResearchRecord(record);

    expect(validationResult.success).toBe(true);

    const result = projectOne(record);

    expect(result.references).toHaveLength(2);

    expect(result.references[0]?.doi).toBe("10.1234/fixture");

    expect(result.references[1]?.doi).toBeUndefined();
  });

  it("RPUB022 rejects malformed DOI text before public catalogue projection", () => {
    const invalidDois = [
      "invalid-doi",
      "10.1234/",
      "10.1234/fixture\u0000",
      "10.1234/fixture\u200B",
      "10.1234/fixture\u202E",
      "10.1234/fixture\uD800",
      "10.1234/fixture\n",
      "10.1234/fixture\r",
      "10.1234/fixture\t",
      "10.1234/fixture value",
      " 10.1234/fixture",
      "10.1234/fixture ",
    ];

    for (const doi of invalidDois) {
      const record = makeResearch({
        references: [
          {
            ...APPROVED_REFERENCE,
            doi,
          },
        ],
      });

      const validationResult = validateResearchRecord(record);

      expect(validationResult.success).toBe(false);

      if (validationResult.success) {
        throw new Error("A malformed research DOI unexpectedly passed runtime validation.");
      }

      expect(
        validationResult.issues.some((issue) => issue.path.join(".") === "references.0.doi"),
      ).toBe(true);

      expect(() => getPublicResearch([record], TEST_CONTEXT)).toThrow(
        ResearchCollectionValidationError,
      );
    }
  });
});
