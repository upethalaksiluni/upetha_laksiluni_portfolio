import { describe, expect, it } from "vitest";

import { RESEARCH_RECORDS } from "@/content/research";

import { RESEARCH_TECHNOLOGY_LABELS } from "@/config/research.config";

import type {
  ResearchDocument,
  ResearchEvidence,
  ResearchFinding,
  ResearchImage,
  ResearchMethodology,
  ResearchReference,
} from "@/types/research";

import {
  createResearch,
  ResearchRecordValidationError,
  type CreateResearchInput,
} from "@/lib/research/create-research";

import { validateResearchRecord } from "@/lib/research/research-validation";

/* =========================================================
   TEST-ONLY RESEARCH FIXTURES
   ========================================================= */

const BASE_INPUT = {
  id: "research-validation-fixture",

  slug: "research-validation-fixture",

  title: "Research Validation Test Fixture",

  summary: "Synthetic research record for runtime tests.",

  description: "This record exists exclusively for software validation tests.",

  category: "systems-engineering",

  type: "independent",

  status: "proposed",
} as const satisfies CreateResearchInput;

const BASE_RECORD = createResearch(BASE_INPUT);

const IMAGE_ROOT = "/images/research/research-validation-fixture";

const DOCUMENT_ROOT = "/documents/research/research-validation-fixture";

const PENDING_IMAGE = {
  id: "test-cover",

  src: `${IMAGE_ROOT}/cover.jpg`,

  alt: "Synthetic conceptual illustration",

  width: 1600,

  height: 1000,

  caption: "Test-only image metadata.",

  kind: "conceptual-illustration",

  approval: "pending-review",

  verification: "pending-review",

  displayOrder: 1,
} as const satisfies ResearchImage;

const PENDING_DOCUMENT = {
  id: "test-abstract",

  title: "Test Research Abstract",

  type: "abstract",

  source: "local",

  href: `${DOCUMENT_ROOT}/abstract.pdf`,

  mediaType: "application/pdf",

  downloadFileName: "research-abstract.pdf",

  approval: "pending-review",

  verification: "pending-review",

  allowPreview: false,

  allowDownload: false,

  displayOrder: 1,
} as const satisfies ResearchDocument;

const PENDING_REFERENCE = {
  id: "test-reference",

  type: "technical-standard",

  title: "Synthetic Reference Metadata",

  citation: "Reference fixture for validation purposes only.",

  publicationYear: 2026,

  doi: "10.1234/test-fixture",

  href: "https://example.org/reference",

  approval: "pending-review",

  verification: "pending-review",

  displayOrder: 1,
} as const satisfies ResearchReference;

const REVIEWED_EVIDENCE = {
  id: "test-evaluation-evidence",

  type: "evaluation-report",

  title: "Synthetic Evaluation Evidence",

  description: "Test-only evaluation metadata. No real evaluation is claimed.",

  referenceIds: [],

  documentIds: [],

  imageIds: [],

  verification: "source-reviewed",

  approval: "pending-review",

  displayOrder: 1,
} as const satisfies ResearchEvidence;

const PRIMARY_METHODOLOGY = {
  approach: "primary-data",

  summary: "Synthetic methodology used to test validation rules.",

  referenceIds: [],

  evidenceIds: [],
} as const satisfies ResearchMethodology;

const SECONDARY_METHODOLOGY = {
  approach: "secondary-data-only",

  summary: "Synthetic secondary-data methodology for validation tests.",

  referenceIds: [],

  evidenceIds: [],
} as const satisfies ResearchMethodology;

const REVIEWED_FINDING = {
  id: "test-finding",

  title: "Synthetic Research Finding",

  description: "A test-only finding used to verify record consistency.",

  validation: "conceptual-only",

  verification: "source-reviewed",

  referenceIds: [],

  evidenceIds: [REVIEWED_EVIDENCE.id],

  approval: "approved",

  displayOrder: 1,
} as const satisfies ResearchFinding;

/* =========================================================
   TEST ASSERTION HELPERS
   ========================================================= */

function expectValidRecord(value: unknown): void {
  const result = validateResearchRecord(value);

  if (!result.success) {
    throw new Error(`Expected a valid research record: ${JSON.stringify(result.issues)}`);
  }

  expect(result.success).toBe(true);
}

function expectInvalidRecord(value: unknown, expectedPath?: string): void {
  const result = validateResearchRecord(value);

  expect(result.success).toBe(false);

  if (result.success) {
    throw new Error("Expected research validation to reject the record.");
  }

  expect(result.issues.length).toBeGreaterThan(0);

  if (expectedPath !== undefined) {
    const paths = result.issues.map((issue) => issue.path.join("."));

    expect(paths).toContain(expectedPath);
  }
}

/* =========================================================
   RESEARCH RUNTIME VALIDATION TESTS
   ========================================================= */

describe("Research runtime validation", () => {
  it("RVAL-001: accepts all established research content records", () => {
    expect(RESEARCH_RECORDS).toHaveLength(3);

    for (const record of RESEARCH_RECORDS) {
      expectValidRecord(record);
    }
  });

  it("RVAL-002: rejects missing or incorrectly typed required fields", () => {
    const invalidValues: readonly unknown[] = [null, undefined, 123, "research", [], {}];

    for (const value of invalidValues) {
      expectInvalidRecord(value);
    }

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        title: undefined,
      },
      "title",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        summary: 123,
      },
      "summary",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        featured: "true",
      },
      "featured",
    );
  });

  it("RVAL-003: rejects unexpected record and nested properties", () => {
    expectInvalidRecord({
      ...BASE_RECORD,

      unrecognisedField: "Unexpected content",
    });

    expectInvalidRecord({
      ...BASE_RECORD,

      seo: {
        ...BASE_RECORD.seo,

        unexpectedMetadata: true,
      },
    });

    expectInvalidRecord({
      ...BASE_RECORD,

      coverImage: {
        ...PENDING_IMAGE,

        unexpectedImageProperty: "Not supported",
      },
    });
  });

  it("RVAL-004: validates configured research classifications", () => {
    expect(RESEARCH_TECHNOLOGY_LABELS["data-fragmentation"]).toBe("Data Fragmentation");

    expectValidRecord({
      ...BASE_RECORD,

      technologies: [
        {
          id: "data-fragmentation",

          usage: "proposed",

          featured: true,
        },
      ],
    });

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        category: "unknown-category",
      },
      "category",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        category: "toString",
      },
      "category",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        publicationStatus: "automatic-publication",
      },
      "publicationStatus",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        technologies: [
          {
            id: "unknown-technology",

            usage: "proposed",

            featured: false,
          },
        ],
      },
      "technologies.0.id",
    );
  });

  it("RVAL-005: rejects blank text and non-canonical identifiers", () => {
    expectInvalidRecord(
      {
        ...BASE_RECORD,

        title: "   ",
      },
      "title",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        summary: " Summary with surrounding spaces ",
      },
      "summary",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        id: "Invalid Research ID",
      },
      "id",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        slug: "../unsafe",
      },
      "slug",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        objectives: [""],
      },
      "objectives.0",
    );
  });

  it("RVAL-006: validates dates and research date-range consistency", () => {
    expectValidRecord({
      ...BASE_RECORD,

      period: {
        startDate: "2026",

        endDate: "2026-12",
      },

      lastUpdated: "2026-12-17",
    });

    expectValidRecord({
      ...BASE_RECORD,

      period: {
        startDate: "2026-12",

        endDate: "2026",
      },
    });

    expectValidRecord({
      ...BASE_RECORD,

      lastUpdated: "2024-02-29",
    });

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        lastUpdated: "2026-02-29",
      },
      "lastUpdated",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        period: {
          startDate: "2026-13",
        },
      },
      "period.startDate",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        period: {
          startDate: "2026-12-01",

          endDate: "2026-11",
        },
      },
      "period.endDate",
    );
  });

  it("RVAL-007: validates scoped research image paths and metadata", () => {
    expectValidRecord({
      ...BASE_RECORD,

      coverImage: PENDING_IMAGE,
    });

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        coverImage: {
          ...PENDING_IMAGE,

          width: 0,
        },
      },
      "coverImage.width",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        coverImage: {
          ...PENDING_IMAGE,

          alt: "",
        },
      },
      "coverImage.alt",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        gallery: [
          {
            ...PENDING_IMAGE,

            caption: "",
          },
        ],
      },
      "gallery.0.caption",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        coverImage: {
          ...PENDING_IMAGE,

          src: "/images/research/other-research/cover.jpg",
        },
      },
      "coverImage.src",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        gallery: [
          {
            ...PENDING_IMAGE,

            src: `${IMAGE_ROOT}/%2e%2e/cover.jpg`,
          },
        ],
      },
      "gallery.0.src",
    );
  });

  it("RVAL-008: validates research document metadata and document permissions", () => {
    expectValidRecord({
      ...BASE_RECORD,

      documents: [PENDING_DOCUMENT],
    });

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        documents: [
          {
            ...PENDING_DOCUMENT,

            href: `${DOCUMENT_ROOT}/report.exe`,
          },
        ],
      },
      "documents.0.href",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        documents: [
          {
            ...PENDING_DOCUMENT,

            mediaType: "text/html",
          },
        ],
      },
      "documents.0.mediaType",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        documents: [
          {
            ...PENDING_DOCUMENT,

            downloadFileName: "../report.pdf",
          },
        ],
      },
      "documents.0.downloadFileName",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        documents: [
          {
            ...PENDING_DOCUMENT,

            allowPreview: true,
          },
        ],
      },
      "documents.0.allowPreview",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        documents: [
          {
            ...PENDING_DOCUMENT,

            allowDownload: true,
          },
        ],
      },
      "documents.0.allowDownload",
    );
  });

  it("RVAL-009: validates reference metadata and external URLs", () => {
    expectValidRecord({
      ...BASE_RECORD,

      references: [PENDING_REFERENCE],
    });

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        references: [
          {
            ...PENDING_REFERENCE,

            href: "http://example.org/reference",
          },
        ],
      },
      "references.0.href",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        references: [
          {
            ...PENDING_REFERENCE,

            doi: "invalid-doi",
          },
        ],
      },
      "references.0.doi",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        references: [
          {
            ...PENDING_REFERENCE,

            publicationYear: 0,
          },
        ],
      },
      "references.0.publicationYear",
    );
  });

  it("RVAL-010: enforces publication and indexing consistency", () => {
    expectInvalidRecord(
      {
        ...BASE_RECORD,

        publicationStatus: "approved-public",
      },
      "publicationStatus",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        seo: {
          ...BASE_RECORD.seo,

          indexable: true,
        },
      },
      "seo.indexable",
    );

    expectValidRecord({
      ...BASE_RECORD,

      publicationStatus: "approved-public",

      verification: "self-reported",

      validation: "conceptual-only",

      seo: {
        ...BASE_RECORD.seo,

        indexable: true,
      },
    });
  });

  it("RVAL-011: rejects approval and evidence-review inconsistencies", () => {
    expectInvalidRecord(
      {
        ...BASE_RECORD,

        coverImage: {
          ...PENDING_IMAGE,

          approval: "approved",
        },
      },
      "coverImage.verification",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        documents: [
          {
            ...PENDING_DOCUMENT,

            approval: "approved",
          },
        ],
      },
      "documents.0.verification",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        references: [
          {
            ...PENDING_REFERENCE,

            approval: "approved",
          },
        ],
      },
      "references.0.verification",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        evidence: [
          {
            ...REVIEWED_EVIDENCE,

            approval: "approved",

            verification: "pending-review",
          },
        ],
      },
      "evidence.0.verification",
    );
  });

  it("RVAL-012: requires appropriate methodology and supporting evaluation evidence", () => {
    expectInvalidRecord(
      {
        ...BASE_RECORD,

        validation: "literature-evaluated",
      },
      "verification",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        verification: "source-reviewed",

        validation: "empirically-validated",

        methodology: SECONDARY_METHODOLOGY,

        evidence: [REVIEWED_EVIDENCE],
      },
      "validation",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        verification: "source-reviewed",

        validation: "prototype-evaluated",

        methodology: PRIMARY_METHODOLOGY,

        evidence: [],
      },
      "evidence",
    );

    expectValidRecord({
      ...BASE_RECORD,

      verification: "source-reviewed",

      validation: "empirically-validated",

      methodology: PRIMARY_METHODOLOGY,

      evidence: [REVIEWED_EVIDENCE],
    });
  });

  it("RVAL-013: rejects unsupported approved or experimental findings", () => {
    expectValidRecord({
      ...BASE_RECORD,

      validation: "conceptual-only",

      findings: [REVIEWED_FINDING],

      evidence: [REVIEWED_EVIDENCE],
    });

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        findings: [
          {
            ...REVIEWED_FINDING,

            evidenceIds: [],

            referenceIds: [],
          },
        ],
      },
      "findings.0.evidenceIds",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        findings: [
          {
            ...REVIEWED_FINDING,

            verification: "self-reported",
          },
        ],
      },
      "findings.0.verification",
    );

    expectInvalidRecord(
      {
        ...BASE_RECORD,

        validation: "conceptual-only",

        findings: [
          {
            ...REVIEWED_FINDING,

            validation: "empirically-validated",
          },
        ],

        evidence: [REVIEWED_EVIDENCE],
      },
      "findings.0.validation",
    );
  });
});

/* =========================================================
   RESEARCH FACTORY TESTS
   ========================================================= */

describe("Research record factory", () => {
  it("RVAL-014: creates records with safe and independent default collections", () => {
    const first = createResearch(BASE_INPUT);

    const second = createResearch(BASE_INPUT);

    expect(first.publicationStatus).toBe("draft");

    expect(first.verification).toBe("pending-review");

    expect(first.validation).toBe("not-assessed");

    expect(first.featured).toBe(false);

    expect(first.seo.indexable).toBe(false);

    expect(first.researchQuestions).toHaveLength(0);

    expect(first.objectives).toHaveLength(0);

    expect(first.documents).toHaveLength(0);

    expect(first.gallery).toHaveLength(0);

    expect(first.references).toHaveLength(0);

    expect(first.evidence).toHaveLength(0);

    expect(first.aim).toBeUndefined();

    expect(first.abstract).toBeUndefined();

    expect(first.methodology).toBeUndefined();

    expect(first.findings).toHaveLength(0);

    expect(first.gallery).not.toBe(second.gallery);

    expect(first.documents).not.toBe(second.documents);

    expectValidRecord(first);
  });

  it("RVAL-015: rejects invalid record creation with structured validation issues", () => {
    expect(() =>
      createResearch({
        ...BASE_INPUT,

        slug: "../unsafe",
      }),
    ).toThrow(ResearchRecordValidationError);

    expect(() =>
      createResearch({
        ...BASE_INPUT,

        publicationStatus: "approved-public",
      }),
    ).toThrow(ResearchRecordValidationError);

    try {
      createResearch({
        ...BASE_INPUT,

        title: "",
      });

      throw new Error("Expected record creation to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(ResearchRecordValidationError);

      if (error instanceof ResearchRecordValidationError) {
        expect(error.issues.map((issue) => issue.path.join("."))).toContain("title");
      }
    }
  });
});
