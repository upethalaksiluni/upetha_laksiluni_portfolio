import { RESEARCH_CONFIG } from "@/config/research.config";

import type {
  ResearchApprovalStatus,
  ResearchDocument,
  ResearchEvidence,
  ResearchEvidenceVerification,
  ResearchFinding,
  ResearchImage,
  ResearchRecord,
  ResearchReference,
  ResearchSection,
  ResearchValidationStatus,
} from "@/types/research";

import {
  createResearchCatalogue,
  ResearchCollectionValidationError,
  validateResearchCollection,
  type ResearchRelationshipCatalogue,
} from "./research-collection";

import {
  isCanonicalResearchSlug,
  isSafeResearchDocumentHref,
  isSafeResearchDownloadFileName,
  isSafeResearchExternalUrl,
  isSafeResearchImagePath,
} from "./research-security";

/* =========================================================
   PUBLIC DATA CONTRACT
   ========================================================= */

/*
 * The type brand distinguishes publication-filtered records
 * from ordinary internal research records at compile time.
 *
 * It does not add a runtime property or create an access
 * control mechanism.
 */

declare const publicResearchBrand: unique symbol;

export type PublicResearchRecord = ResearchRecord & {
  readonly publicationStatus: "approved-public";

  readonly verification: "source-reviewed" | "self-reported";

  readonly [publicResearchBrand]: true;
};

export interface ResearchPublicationContext extends ResearchRelationshipCatalogue {
  readonly publicProjectIds: readonly string[];

  readonly publicSkillIds: readonly string[];
}

/* =========================================================
   SHARED PUBLICATION HELPERS
   ========================================================= */

function compareDisplayOrder<
  T extends {
    readonly id: string;
    readonly displayOrder: number;
  },
>(first: T, second: T): number {
  return first.displayOrder - second.displayOrder || first.id.localeCompare(second.id, "en");
}

function filterRelationshipIds(ids: readonly string[], allowedIds: ReadonlySet<string>): string[] {
  return ids.filter((id) => allowedIds.has(id));
}

function intersectIdentifiers(
  registeredIds: readonly string[],
  publicIds: readonly string[],
): ReadonlySet<string> {
  const registered = new Set(registeredIds);

  return new Set(publicIds.filter((id) => registered.has(id)));
}

function isApprovedItem(item: {
  readonly approval: ResearchApprovalStatus;
  readonly verification: ResearchEvidenceVerification;
}): boolean {
  return (
    item.approval === "approved" &&
    (item.verification === "source-reviewed" || item.verification === "self-reported")
  );
}

function isSourceReviewedItem(item: {
  readonly approval: ResearchApprovalStatus;
  readonly verification: ResearchEvidenceVerification;
}): boolean {
  return item.approval === "approved" && item.verification === "source-reviewed";
}

/* =========================================================
   RESEARCH-LEVEL PUBLICATION ELIGIBILITY
   ========================================================= */

/*
 * This predicate checks initial publication eligibility.
 *
 * It is not a substitute for the complete public
 * projection. An eligible record may subsequently be
 * excluded if its scientific validation cannot be
 * supported by its approved public evidence.
 */

export function isPublicResearch(record: ResearchRecord): boolean {
  return (
    record.publicationStatus === RESEARCH_CONFIG.publication.publicStatus &&
    (record.verification === "source-reviewed" || record.verification === "self-reported")
  );
}

/* =========================================================
   PUBLIC IMAGE FILTERING
   ========================================================= */

function isPublicImage(image: ResearchImage, researchSlug: string): boolean {
  return isApprovedItem(image) && isSafeResearchImagePath(image.src, researchSlug);
}

/* =========================================================
   PUBLIC DOCUMENT FILTERING
   ========================================================= */

function isPublicDocument(document: ResearchDocument, researchSlug: string): boolean {
  if (!isApprovedItem(document)) {
    return false;
  }

  if (!isSafeResearchDocumentHref(document.href, document.source, researchSlug)) {
    return false;
  }

  if (
    document.downloadFileName !== undefined &&
    !isSafeResearchDownloadFileName(document.downloadFileName)
  ) {
    return false;
  }

  /*
   * A document with neither approved delivery operation
   * is excluded from the public document collection.
   *
   * These flags control the application's presentation.
   * They do not secure files already available under
   * the application's public directory.
   */

  return document.allowPreview || document.allowDownload;
}

/* =========================================================
   PUBLIC REFERENCE FILTERING
   ========================================================= */

function isPublicReference(reference: ResearchReference): boolean {
  /*
   * Bibliographic records must have their supporting
   * source reviewed before public display.
   */

  if (!isSourceReviewedItem(reference)) {
    return false;
  }

  if (reference.href !== undefined && !isSafeResearchExternalUrl(reference.href)) {
    return false;
  }

  /*
   * Apply a conservative DOI presentation boundary.
   * DOI syntax alone does not prove that a reference
   * is genuine or bibliographically accurate.
   */

  if (reference.doi !== undefined && /[\s\p{C}]/u.test(reference.doi)) {
    return false;
  }

  return true;
}

/* =========================================================
   PUBLIC SUPPORTING EVIDENCE
   ========================================================= */

function projectEvidence(
  evidence: readonly ResearchEvidence[],
  referenceIds: ReadonlySet<string>,
  documentIds: ReadonlySet<string>,
  imageIds: ReadonlySet<string>,
): ResearchEvidence[] {
  return evidence
    .flatMap((item): ResearchEvidence[] => {
      if (!isApprovedItem(item)) {
        return [];
      }

      const publicReferenceIds = filterRelationshipIds(item.referenceIds, referenceIds);

      const publicDocumentIds = filterRelationshipIds(item.documentIds, documentIds);

      const publicImageIds = filterRelationshipIds(item.imageIds, imageIds);

      const originalRelationshipCount =
        item.referenceIds.length + item.documentIds.length + item.imageIds.length;

      const publicRelationshipCount =
        publicReferenceIds.length + publicDocumentIds.length + publicImageIds.length;

      /*
       * Do not expose previously linked evidence as
       * independent supporting evidence when every
       * associated item has been removed.
       *
       * Approved evidence summaries that never required
       * a public attachment can remain available.
       */

      if (originalRelationshipCount > 0 && publicRelationshipCount === 0) {
        return [];
      }

      return [
        {
          ...item,

          referenceIds: publicReferenceIds,

          documentIds: publicDocumentIds,

          imageIds: publicImageIds,
        },
      ];
    })
    .sort(compareDisplayOrder);
}

/* =========================================================
   SCIENTIFIC VALIDATION CONSISTENCY
   ========================================================= */

const VALIDATION_ORDER = {
  "not-assessed": 0,

  "conceptual-only": 1,

  "literature-evaluated": 2,

  "prototype-evaluated": 3,

  "empirically-validated": 4,
} as const satisfies Readonly<Record<ResearchValidationStatus, number>>;

function isExperimentalValidation(validation: ResearchValidationStatus): boolean {
  return validation === "prototype-evaluated" || validation === "empirically-validated";
}

function supportsExperimentalValidation(
  evidence: ResearchEvidence,
  validation: ResearchValidationStatus,
): boolean {
  if (!isSourceReviewedItem(evidence)) {
    return false;
  }

  if (validation === "empirically-validated") {
    return evidence.type === "evaluation-report";
  }

  if (validation === "prototype-evaluated") {
    return evidence.type === "prototype-documentation" || evidence.type === "evaluation-report";
  }

  return false;
}

function hasRequiredPublicValidationEvidence(
  validation: ResearchValidationStatus,
  evidence: readonly ResearchEvidence[],
): boolean {
  if (validation === "literature-evaluated") {
    return evidence.some(isSourceReviewedItem);
  }

  if (isExperimentalValidation(validation)) {
    return evidence.some((item) => supportsExperimentalValidation(item, validation));
  }

  return true;
}

/* =========================================================
   PUBLIC RESEARCH FINDINGS
   ========================================================= */

function projectFindings(
  record: ResearchRecord,
  referenceIds: ReadonlySet<string>,
  publicEvidence: readonly ResearchEvidence[],
): ResearchFinding[] {
  const reviewedEvidence = publicEvidence.filter(isSourceReviewedItem);

  const reviewedEvidenceIds = new Set(reviewedEvidence.map((item) => item.id));

  return record.findings
    .flatMap((finding): ResearchFinding[] => {
      if (!isSourceReviewedItem(finding)) {
        return [];
      }

      /*
       * Do not publish a finding with a stronger
       * validation classification than its research
       * record.
       */

      if (VALIDATION_ORDER[finding.validation] > VALIDATION_ORDER[record.validation]) {
        return [];
      }

      const publicReferenceIds = filterRelationshipIds(finding.referenceIds, referenceIds);

      const publicEvidenceIds = filterRelationshipIds(finding.evidenceIds, reviewedEvidenceIds);

      if (publicReferenceIds.length === 0 && publicEvidenceIds.length === 0) {
        return [];
      }

      if (isExperimentalValidation(finding.validation)) {
        const linkedEvidenceIds = new Set(publicEvidenceIds);

        const hasRelevantExperimentalEvidence = reviewedEvidence.some((item) => {
          return (
            linkedEvidenceIds.has(item.id) &&
            supportsExperimentalValidation(item, finding.validation)
          );
        });

        if (!hasRelevantExperimentalEvidence) {
          return [];
        }
      }

      return [
        {
          ...finding,

          referenceIds: publicReferenceIds,

          evidenceIds: publicEvidenceIds,
        },
      ];
    })
    .sort(compareDisplayOrder);
}

/* =========================================================
   PUBLIC LITERATURE SECTIONS
   ========================================================= */

function projectLiteratureOverview(
  sections: readonly ResearchSection[],
  referenceIds: ReadonlySet<string>,
  evidenceIds: ReadonlySet<string>,
): ResearchSection[] {
  return sections
    .flatMap((section): ResearchSection[] => {
      const publicReferenceIds = filterRelationshipIds(section.referenceIds, referenceIds);

      const publicEvidenceIds = filterRelationshipIds(section.evidenceIds, evidenceIds);

      const originallySupported = section.referenceIds.length > 0 || section.evidenceIds.length > 0;

      if (
        originallySupported &&
        publicReferenceIds.length === 0 &&
        publicEvidenceIds.length === 0
      ) {
        return [];
      }

      return [
        {
          ...section,

          referenceIds: publicReferenceIds,

          evidenceIds: publicEvidenceIds,
        },
      ];
    })
    .sort(compareDisplayOrder);
}

/* =========================================================
   SINGLE RECORD PUBLIC PROJECTION
   ========================================================= */

function projectResearchRecord(
  record: ResearchRecord,
  projectIds: ReadonlySet<string>,
  skillIds: ReadonlySet<string>,
): ResearchRecord | undefined {
  if (!isPublicResearch(record)) {
    return undefined;
  }

  const coverImage =
    record.coverImage && isPublicImage(record.coverImage, record.slug)
      ? record.coverImage
      : undefined;

  const gallery = record.gallery
    .filter((image) => isPublicImage(image, record.slug))
    .sort(compareDisplayOrder);

  const documents = record.documents
    .filter((document) => isPublicDocument(document, record.slug))
    .sort(compareDisplayOrder);

  const references = record.references.filter(isPublicReference).sort(compareDisplayOrder);

  const imageIds = new Set(gallery.map((image) => image.id));

  if (coverImage) {
    imageIds.add(coverImage.id);
  }

  const documentIds = new Set(documents.map((document) => document.id));

  const referenceIds = new Set(references.map((reference) => reference.id));

  const evidence = projectEvidence(record.evidence, referenceIds, documentIds, imageIds);

  /*
   * Never silently downgrade a research classification
   * to make a record publishable. Its approved prose
   * might still contain the original evaluation claims.
   *
   * Withhold the entire record when required supporting
   * public evidence is missing.
   */

  if (!hasRequiredPublicValidationEvidence(record.validation, evidence)) {
    return undefined;
  }

  const evidenceIds = new Set(evidence.map((item) => item.id));

  const findings = projectFindings(record, referenceIds, evidence);

  const methodology = record.methodology
    ? {
        ...record.methodology,

        referenceIds: filterRelationshipIds(record.methodology.referenceIds, referenceIds),

        evidenceIds: filterRelationshipIds(record.methodology.evidenceIds, evidenceIds),
      }
    : undefined;

  const conceptualFramework = record.conceptualFramework
    ? {
        ...record.conceptualFramework,

        diagramIds: filterRelationshipIds(record.conceptualFramework.diagramIds, imageIds),

        referenceIds: filterRelationshipIds(record.conceptualFramework.referenceIds, referenceIds),

        evidenceIds: filterRelationshipIds(record.conceptualFramework.evidenceIds, evidenceIds),
      }
    : undefined;

  const technologies = record.technologies.map((technology) => ({
    ...technology,

    relatedSkillId:
      technology.relatedSkillId && skillIds.has(technology.relatedSkillId)
        ? technology.relatedSkillId
        : undefined,
  }));

  const socialImageId =
    record.seo.socialImageId && imageIds.has(record.seo.socialImageId)
      ? record.seo.socialImageId
      : undefined;

  /*
   * The incoming record has already passed the strict
   * research schema and complete collection validation.
   *
   * Its record-level descriptive text is considered
   * approved as part of the record's publication review.
   *
   * Publication filtering does not automatically redact
   * confidential information embedded in free text.
   */

  return {
    ...record,

    coverImage,

    gallery,

    documents,

    references,

    evidence,

    findings,

    methodology,

    conceptualFramework,

    technologies,

    literatureOverview: projectLiteratureOverview(
      record.literatureOverview,
      referenceIds,
      evidenceIds,
    ),

    relatedProjectIds: filterRelationshipIds(record.relatedProjectIds, projectIds),

    relatedSkillIds: filterRelationshipIds(record.relatedSkillIds, skillIds),

    seo: {
      ...record.seo,

      socialImageId,
    },
  };
}

/* =========================================================
   COMPLETE PUBLIC RESEARCH CATALOGUE
   ========================================================= */

export function getPublicResearch(
  input: unknown,
  context: ResearchPublicationContext,
): readonly PublicResearchRecord[] {
  /*
   * Validate the complete internal catalogue before
   * processing any publication decisions.
   *
   * Invalid content fails closed.
   */

  const result = validateResearchCollection(input, context);

  if (!result.success) {
    throw new ResearchCollectionValidationError(result.issues);
  }

  const projectIds = intersectIdentifiers(context.projectIds, context.publicProjectIds);

  const skillIds = intersectIdentifiers(context.skillIds, context.publicSkillIds);

  const candidates = result.records.flatMap((record): ResearchRecord[] => {
    const projected = projectResearchRecord(record, projectIds, skillIds);

    return projected ? [projected] : [];
  });

  /*
   * Use the IDs of records that actually survived the
   * complete publication projection, not merely those
   * initially marked approved-public.
   */

  const publicResearchIds = new Set(candidates.map((record) => record.id));

  const projectedRecords = candidates.map((record): ResearchRecord => ({
    ...record,

    relatedResearchIds: record.relatedResearchIds.filter(
      (id) => id !== record.id && publicResearchIds.has(id),
    ),
  }));

  /*
   * Reuse the existing collection registration boundary
   * to check all remaining relationships and freeze the
   * final public data deeply.
   */

  const validatedPublicRecords = createResearchCatalogue(projectedRecords, {
    projectIds: [...projectIds],

    skillIds: [...skillIds],
  });

  return validatedPublicRecords as readonly PublicResearchRecord[];
}

/* =========================================================
   PUBLIC ROUTE LOOKUP
   ========================================================= */

export function findPublicResearchBySlug(
  records: readonly PublicResearchRecord[],
  slug: unknown,
): PublicResearchRecord | undefined {
  if (!isCanonicalResearchSlug(slug)) {
    return undefined;
  }

  return records.find((record) => record.slug === slug);
}

/* =========================================================
   RECORD-LEVEL INDEXING ELIGIBILITY
   ========================================================= */

export function getIndexableResearch(
  records: readonly PublicResearchRecord[],
): readonly PublicResearchRecord[] {
  /*
   * This identifies record-level SEO eligibility only.
   *
   * Future site-wide production and indexing policies
   * must still be applied before generating a sitemap,
   * canonical metadata or robots directives.
   */

  return Object.freeze(records.filter((record) => record.seo.indexable));
}
