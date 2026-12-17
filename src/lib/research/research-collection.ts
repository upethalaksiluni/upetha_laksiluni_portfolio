import type { ResearchImage, ResearchImageKind, ResearchRecord } from "@/types/research";

import { validateResearchRecord, type ResearchValidationIssue } from "./research-validation";

/* =========================================================
   RESEARCH COLLECTION TYPES
   ========================================================= */

export interface ResearchRelationshipCatalogue {
  readonly projectIds: readonly string[];
  readonly skillIds: readonly string[];
}

export type ResearchCollectionValidationResult =
  | {
      readonly success: true;
      readonly records: readonly ResearchRecord[];
    }
  | {
      readonly success: false;
      readonly issues: readonly ResearchValidationIssue[];
    };

interface IndexedResearchRecord {
  readonly index: number;
  readonly record: ResearchRecord;
}

type IssueReporter = (code: string, path: readonly string[], message: string) => void;

const DIAGRAM_KINDS: ReadonlySet<ResearchImageKind> = new Set<ResearchImageKind>([
  "conceptual-diagram",
  "methodology-diagram",
  "architecture-diagram",
]);

/* =========================================================
   VALIDATION ERROR
   ========================================================= */

export class ResearchCollectionValidationError extends Error {
  public readonly issues: readonly ResearchValidationIssue[];

  public constructor(issues: readonly ResearchValidationIssue[]) {
    super(`Research catalogue validation failed with ${issues.length} issue(s).`);

    this.name = "ResearchCollectionValidationError";
    this.issues = issues;
  }
}

/* =========================================================
   DUPLICATE VALIDATION
   ========================================================= */

function validateUniqueValues(
  values: readonly string[],
  path: readonly string[],
  report: IssueReporter,
): void {
  const seen = new Set<string>();

  values.forEach((value, index) => {
    if (seen.has(value)) {
      report("duplicate-identifier", [...path, String(index)], `Duplicate value "${value}".`);

      return;
    }

    seen.add(value);
  });
}

function validateUniqueItemIds<
  T extends {
    readonly id: string;
  },
>(items: readonly T[], path: readonly string[], report: IssueReporter): void {
  const seen = new Set<string>();

  items.forEach((item, index) => {
    if (seen.has(item.id)) {
      report(
        "duplicate-identifier",
        [...path, String(index), "id"],
        `Duplicate identifier "${item.id}".`,
      );

      return;
    }

    seen.add(item.id);
  });
}

/* =========================================================
   RELATIONSHIP VALIDATION
   ========================================================= */

function validateRelationshipIds(
  ids: readonly string[],
  allowedIds: ReadonlySet<string>,
  path: readonly string[],
  report: IssueReporter,
): void {
  validateUniqueValues(ids, path, report);

  ids.forEach((id, index) => {
    if (!allowedIds.has(id)) {
      report(
        "unresolved-relationship",
        [...path, String(index)],
        `Relationship identifier "${id}" does not resolve to a registered record.`,
      );
    }
  });
}

function validateReferenceAndEvidenceRelationships(
  item: {
    readonly referenceIds: readonly string[];
    readonly evidenceIds: readonly string[];
  },
  referenceIds: ReadonlySet<string>,
  evidenceIds: ReadonlySet<string>,
  path: readonly string[],
  report: IssueReporter,
): void {
  validateRelationshipIds(item.referenceIds, referenceIds, [...path, "referenceIds"], report);

  validateRelationshipIds(item.evidenceIds, evidenceIds, [...path, "evidenceIds"], report);
}

/* =========================================================
   IMAGE RELATIONSHIP VALIDATION
   ========================================================= */

function createImageRegistry(
  record: ResearchRecord,
  path: readonly string[],
  report: IssueReporter,
): ReadonlyMap<string, ResearchImage> {
  const images = new Map<string, ResearchImage>();

  if (record.coverImage) {
    images.set(record.coverImage.id, record.coverImage);
  }

  record.gallery.forEach((image, index) => {
    if (images.has(image.id)) {
      report(
        "duplicate-identifier",
        [...path, "gallery", String(index), "id"],
        `Duplicate research image identifier "${image.id}".`,
      );

      return;
    }

    images.set(image.id, image);
  });

  return images;
}

function isApprovedResearchImage(image: ResearchImage): boolean {
  return image.approval === "approved" && image.verification !== "pending-review";
}

function validateDiagramRelationships(
  record: ResearchRecord,
  images: ReadonlyMap<string, ResearchImage>,
  path: readonly string[],
  report: IssueReporter,
): void {
  if (!record.conceptualFramework) {
    return;
  }

  const diagramPath = [...path, "conceptualFramework", "diagramIds"];

  validateRelationshipIds(
    record.conceptualFramework.diagramIds,
    new Set(images.keys()),
    diagramPath,
    report,
  );

  record.conceptualFramework.diagramIds.forEach((id, index) => {
    const image = images.get(id);

    if (!image) {
      return;
    }

    if (!DIAGRAM_KINDS.has(image.kind)) {
      report(
        "invalid-diagram-kind",
        [...diagramPath, String(index)],
        `Image "${id}" is not classified as a conceptual, methodology or architecture diagram.`,
      );
    }

    if (!isApprovedResearchImage(image)) {
      report(
        "unapproved-diagram",
        [...diagramPath, String(index)],
        `Diagram "${id}" must be approved and must not have pending verification.`,
      );
    }
  });
}

function validateSocialImageRelationship(
  record: ResearchRecord,
  images: ReadonlyMap<string, ResearchImage>,
  path: readonly string[],
  report: IssueReporter,
): void {
  const socialImageId = record.seo.socialImageId;

  if (!socialImageId) {
    return;
  }

  const image = images.get(socialImageId);

  if (!image) {
    report(
      "unresolved-relationship",
      [...path, "seo", "socialImageId"],
      `Social image "${socialImageId}" does not resolve to a registered research image.`,
    );

    return;
  }

  if (!isApprovedResearchImage(image)) {
    report(
      "unapproved-social-image",
      [...path, "seo", "socialImageId"],
      `Social image "${socialImageId}" must be approved and must not have pending verification.`,
    );
  }
}

/* =========================================================
   RESEARCH RECORD RELATIONSHIPS
   ========================================================= */

function validateRecordRelationships(
  record: ResearchRecord,
  index: number,
  researchIds: ReadonlySet<string>,
  projectIds: ReadonlySet<string>,
  skillIds: ReadonlySet<string>,
  report: IssueReporter,
): void {
  const path = [String(index)];

  /* Primary and secondary research categories. */

  validateUniqueValues(record.secondaryCategories, [...path, "secondaryCategories"], report);

  record.secondaryCategories.forEach((category, categoryIndex) => {
    if (category === record.category) {
      report(
        "duplicate-primary-category",
        [...path, "secondaryCategories", String(categoryIndex)],
        "The primary research category must not also appear as a secondary category.",
      );
    }
  });

  /* Unique identifiers within each nested collection. */

  validateUniqueItemIds(record.technologies, [...path, "technologies"], report);

  validateUniqueItemIds(record.references, [...path, "references"], report);

  validateUniqueItemIds(record.documents, [...path, "documents"], report);

  validateUniqueItemIds(record.evidence, [...path, "evidence"], report);

  validateUniqueItemIds(record.literatureOverview, [...path, "literatureOverview"], report);

  validateUniqueItemIds(record.findings, [...path, "findings"], report);

  const referenceIds = new Set(record.references.map((reference) => reference.id));

  const evidenceIds = new Set(record.evidence.map((evidence) => evidence.id));

  const documentIds = new Set(record.documents.map((document) => document.id));

  const images = createImageRegistry(record, path, report);

  const imageIds = new Set(images.keys());

  /* Research methodology relationships. */

  if (record.methodology) {
    validateReferenceAndEvidenceRelationships(
      record.methodology,
      referenceIds,
      evidenceIds,
      [...path, "methodology"],
      report,
    );
  }

  /* Literature overview relationships. */

  record.literatureOverview.forEach((section, sectionIndex) => {
    validateReferenceAndEvidenceRelationships(
      section,
      referenceIds,
      evidenceIds,
      [...path, "literatureOverview", String(sectionIndex)],
      report,
    );
  });

  /* Conceptual framework relationships. */

  if (record.conceptualFramework) {
    validateReferenceAndEvidenceRelationships(
      record.conceptualFramework,
      referenceIds,
      evidenceIds,
      [...path, "conceptualFramework"],
      report,
    );
  }

  validateDiagramRelationships(record, images, path, report);

  /* Research findings relationships. */

  record.findings.forEach((finding, findingIndex) => {
    validateReferenceAndEvidenceRelationships(
      finding,
      referenceIds,
      evidenceIds,
      [...path, "findings", String(findingIndex)],
      report,
    );
  });

  /* Supporting evidence relationships. */

  record.evidence.forEach((evidence, evidenceIndex) => {
    const evidencePath = [...path, "evidence", String(evidenceIndex)];

    validateRelationshipIds(
      evidence.referenceIds,
      referenceIds,
      [...evidencePath, "referenceIds"],
      report,
    );

    validateRelationshipIds(
      evidence.documentIds,
      documentIds,
      [...evidencePath, "documentIds"],
      report,
    );

    validateRelationshipIds(evidence.imageIds, imageIds, [...evidencePath, "imageIds"], report);
  });

  /*
   * Research relationships can be directional.
   * Reciprocal relationships are allowed, but a record
   * cannot reference itself.
   */

  validateRelationshipIds(
    record.relatedResearchIds,
    researchIds,
    [...path, "relatedResearchIds"],
    report,
  );

  record.relatedResearchIds.forEach((id, researchIndex) => {
    if (id === record.id) {
      report(
        "self-relationship",
        [...path, "relatedResearchIds", String(researchIndex)],
        "A research record cannot be related to itself.",
      );
    }
  });

  /*
   * Validate against all registered related records.
   * Publication filtering is performed separately.
   */

  validateRelationshipIds(
    record.relatedProjectIds,
    projectIds,
    [...path, "relatedProjectIds"],
    report,
  );

  validateRelationshipIds(record.relatedSkillIds, skillIds, [...path, "relatedSkillIds"], report);

  record.technologies.forEach((technology, technologyIndex) => {
    if (technology.relatedSkillId && !skillIds.has(technology.relatedSkillId)) {
      report(
        "unresolved-relationship",
        [...path, "technologies", String(technologyIndex), "relatedSkillId"],
        `Technology skill identifier "${technology.relatedSkillId}" does not resolve to a registered skill.`,
      );
    }
  });

  validateSocialImageRelationship(record, images, path, report);
}

/* =========================================================
   COMPLETE COLLECTION VALIDATION
   ========================================================= */

export function validateResearchCollection(
  input: unknown,
  catalogue: ResearchRelationshipCatalogue,
): ResearchCollectionValidationResult {
  const issues: ResearchValidationIssue[] = [];

  const report: IssueReporter = (code, path, message) => {
    issues.push({
      code,
      path: [...path],
      message,
    });
  };

  if (!Array.isArray(input)) {
    report("invalid-collection", [], "The research catalogue must be an array.");

    return {
      success: false,
      issues,
    };
  }

  const validRecords: IndexedResearchRecord[] = [];

  /*
   * Validate every record before accessing its fields.
   * Preserve its original index for meaningful error paths.
   */

  for (let index = 0; index < input.length; index += 1) {
    const result = validateResearchRecord(input[index]);

    if (!result.success) {
      result.issues.forEach((issue) => {
        report(issue.code, [String(index), ...issue.path], issue.message);
      });

      continue;
    }

    validRecords.push({
      index,
      record: result.record,
    });
  }

  const researchIds = new Set<string>();
  const researchSlugs = new Set<string>();

  /*
   * Research IDs and canonical route slugs must each be
   * unique across the complete internal catalogue.
   */

  validRecords.forEach(({ index, record }) => {
    if (researchIds.has(record.id)) {
      report(
        "duplicate-research-id",
        [String(index), "id"],
        `Duplicate research ID "${record.id}".`,
      );
    }

    if (researchSlugs.has(record.slug)) {
      report(
        "duplicate-research-slug",
        [String(index), "slug"],
        `Duplicate research slug "${record.slug}".`,
      );
    }

    researchIds.add(record.id);
    researchSlugs.add(record.slug);
  });

  const projectIds = new Set(catalogue.projectIds);
  const skillIds = new Set(catalogue.skillIds);

  validRecords.forEach(({ index, record }) => {
    validateRecordRelationships(record, index, researchIds, projectIds, skillIds, report);
  });

  if (issues.length > 0) {
    return {
      success: false,
      issues,
    };
  }

  return {
    success: true,
    records: validRecords.map(({ record }) => record),
  };
}

/* =========================================================
   IMMUTABLE CATALOGUE REGISTRATION
   ========================================================= */

function freezeRecursively(value: unknown): void {
  if (value === null || typeof value !== "object") {
    return;
  }

  /*
   * Only validated research data reaches this function.
   * Research records consist of nested plain objects,
   * arrays and primitive values.
   */

  for (const child of Object.values(value)) {
    freezeRecursively(child);
  }

  Object.freeze(value);
}

export function createResearchCatalogue(
  input: unknown,
  catalogue: ResearchRelationshipCatalogue,
): readonly ResearchRecord[] {
  const result = validateResearchCollection(input, catalogue);

  if (!result.success) {
    throw new ResearchCollectionValidationError(result.issues);
  }

  /*
   * Freeze the parsed, validated catalogue rather than
   * exposing mutable shared content to consumers.
   */

  freezeRecursively(result.records);

  return result.records;
}
