import { describe, expect, it } from "vitest";

import {
  RESEARCH_CATEGORIES,
  RESEARCH_CONFIG,
  RESEARCH_TECHNOLOGY_LABELS,
  RESEARCH_TYPE_LABELS,
  RESEARCH_STATUS_LABELS,
} from "@/config/research.config";

import { RESEARCH_RECORDS } from "@/content/research";

import { DECOY_STEGO_RESEARCH } from "@/content/research/decoy-stego-communication";

describe("Research content catalogue", () => {
  it("RCC-001: registers all three initial research records", () => {
    expect(RESEARCH_RECORDS).toHaveLength(3);

    expect(RESEARCH_RECORDS.map((record) => record.id)).toEqual([
      "wearable-ballistic-protection",
      "decoy-stego-cryptography",
      "ar-ai-residential-planning",
    ]);
  });

  it("RCC-002: uses unique canonical research identifiers and slugs", () => {
    const ids = RESEARCH_RECORDS.map((record) => record.id);

    const slugs = RESEARCH_RECORDS.map((record) => record.slug);

    expect(new Set(ids).size).toBe(ids.length);

    expect(new Set(slugs).size).toBe(slugs.length);

    for (const record of RESEARCH_RECORDS) {
      expect(record.id).toMatch(RESEARCH_CONFIG.security.canonicalSlugPattern);

      expect(record.slug).toMatch(RESEARCH_CONFIG.security.canonicalSlugPattern);
    }
  });

  it("RCC-003: references configured research classifications", () => {
    for (const record of RESEARCH_RECORDS) {
      expect(RESEARCH_CATEGORIES).toHaveProperty(record.category);

      expect(RESEARCH_TYPE_LABELS).toHaveProperty(record.type);

      expect(RESEARCH_STATUS_LABELS).toHaveProperty(record.status);

      expect(record.secondaryCategories).not.toContain(record.category);

      expect(new Set(record.secondaryCategories).size).toBe(record.secondaryCategories.length);

      for (const category of record.secondaryCategories) {
        expect(RESEARCH_CATEGORIES).toHaveProperty(category);
      }
    }
  });

  it("RCC-004: uses configured and non-duplicate research technologies", () => {
    for (const record of RESEARCH_RECORDS) {
      const technologyIds = record.technologies.map((technology) => technology.id);

      expect(new Set(technologyIds).size).toBe(technologyIds.length);

      for (const technology of record.technologies) {
        expect(RESEARCH_TECHNOLOGY_LABELS).toHaveProperty(technology.id);
      }
    }
  });

  it("RCC-005: retains draft publication and disabled indexing", () => {
    for (const record of RESEARCH_RECORDS) {
      expect(record.publicationStatus).toBe("draft");

      expect(record.publicationStatus).not.toBe(RESEARCH_CONFIG.publication.publicStatus);

      expect(record.seo.indexable).toBe(false);
    }
  });

  it("RCC-006: does not attach unapproved media or claim unverified findings", () => {
    for (const record of RESEARCH_RECORDS) {
      expect(record.validation).toBe("conceptual-only");

      expect(record.findings).toHaveLength(0);

      expect(record.coverImage).toBeUndefined();

      expect(record.gallery).toHaveLength(0);

      expect(record.documents).toHaveLength(0);
    }
  });

  it("RCC-007: preserves the dissertation research boundaries", () => {
    expect(DECOY_STEGO_RESEARCH.type).toBe("undergraduate-dissertation");

    expect(DECOY_STEGO_RESEARCH.status).toBe("ongoing");

    expect(DECOY_STEGO_RESEARCH.academicContext.moduleCode).toBe("CIS6000");

    expect(DECOY_STEGO_RESEARCH.methodology.approach).toBe("secondary-data-only");

    expect(DECOY_STEGO_RESEARCH.aim).toBe(
      "To analyze existing research on cryptographic protection, binary data splitting, audio steganography, cyber deception and secure communication, and to design an evidence-based framework for confidential enterprise voice-message communication.",
    );

    expect(DECOY_STEGO_RESEARCH.researchQuestions).toHaveLength(8);

    expect(DECOY_STEGO_RESEARCH.objectives).toHaveLength(10);
  });

  it("RCC-008: preserves research relationship integrity", () => {
    const researchIds = new Set(RESEARCH_RECORDS.map((record) => record.id));

    for (const record of RESEARCH_RECORDS) {
      expect(record.relatedResearchIds).not.toContain(record.id);

      expect(new Set(record.relatedResearchIds).size).toBe(record.relatedResearchIds.length);

      for (const relatedId of record.relatedResearchIds) {
        expect(researchIds.has(relatedId)).toBe(true);
      }
    }
  });

  it("RCC-009: maintains valid local reference and evidence relationships", () => {
    for (const record of RESEARCH_RECORDS) {
      const referenceIds = new Set(record.references.map((reference) => reference.id));

      const evidenceIds = new Set(record.evidence.map((evidence) => evidence.id));

      const documentIds = new Set(record.documents.map((document) => document.id));

      const imageIds = new Set(record.gallery.map((image) => image.id));

      if (record.coverImage) {
        imageIds.add(record.coverImage.id);
      }

      expect(referenceIds.size).toBe(record.references.length);

      expect(evidenceIds.size).toBe(record.evidence.length);

      for (const evidence of record.evidence) {
        for (const referenceId of evidence.referenceIds) {
          expect(referenceIds.has(referenceId)).toBe(true);
        }

        for (const documentId of evidence.documentIds) {
          expect(documentIds.has(documentId)).toBe(true);
        }

        for (const imageId of evidence.imageIds) {
          expect(imageIds.has(imageId)).toBe(true);
        }
      }

      const referenceBearingSections = [
        record.methodology,
        record.conceptualFramework,
        ...record.literatureOverview,
        ...record.findings,
      ];

      for (const section of referenceBearingSections) {
        if (!section) {
          continue;
        }

        for (const referenceId of section.referenceIds) {
          expect(referenceIds.has(referenceId)).toBe(true);
        }

        for (const evidenceId of section.evidenceIds) {
          expect(evidenceIds.has(evidenceId)).toBe(true);
        }
      }

      if (record.conceptualFramework) {
        for (const diagramId of record.conceptualFramework.diagramIds) {
          expect(imageIds.has(diagramId)).toBe(true);
        }
      }
    }
  });
});
