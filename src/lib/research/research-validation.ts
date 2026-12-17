import { z } from "zod";

import {
  RESEARCH_APPROVAL_LABELS,
  RESEARCH_CATEGORIES,
  RESEARCH_CONFIG,
  RESEARCH_DOCUMENT_TYPE_LABELS,
  RESEARCH_EVIDENCE_LABELS,
  RESEARCH_IMAGE_KIND_LABELS,
  RESEARCH_METHODOLOGY_LABELS,
  RESEARCH_PUBLICATION_LABELS,
  RESEARCH_STATUS_LABELS,
  RESEARCH_TECHNOLOGY_LABELS,
  RESEARCH_TECHNOLOGY_USAGE_LABELS,
  RESEARCH_TYPE_LABELS,
  RESEARCH_VALIDATION_LABELS,
} from "@/config/research.config";

import type {
  ResearchApprovalStatus,
  ResearchEvidenceVerification,
  ResearchRecord,
  ResearchValidationStatus,
} from "@/types/research";

import {
  isCanonicalResearchId,
  isCanonicalResearchSlug,
  isSafeResearchDocumentHref,
  isSafeResearchDownloadFileName,
  isSafeResearchExternalUrl,
  isSafeResearchImagePath,
} from "./research-security";

/* =========================================================
   VALIDATION RESULT CONTRACTS
   ========================================================= */

export interface ResearchValidationIssue {
  readonly code: string;
  readonly path: readonly string[];
  readonly message: string;
}

export type ResearchValidationResult =
  | {
      readonly success: true;
      readonly record: ResearchRecord;
    }
  | {
      readonly success: false;
      readonly issues: readonly ResearchValidationIssue[];
    };

/* =========================================================
   REUSABLE FIELD SCHEMAS
   ========================================================= */

const MAX_TEXT_LENGTH = 12000;

const MAX_COLLECTION_LENGTH = 256;

const MAX_IMAGE_DIMENSION = 32768;

const textSchema = z
  .string()
  .min(1)
  .max(MAX_TEXT_LENGTH)
  .refine(
    (value) =>
      value === value.trim() &&
      value.trim().length > 0 &&
      !/\p{Cc}/u.test(value.replace(/[\t\r\n]/gu, "")),
    {
      message:
        "Text must not be blank, contain surrounding whitespace or contain disallowed control characters.",
    },
  );

const optionalTextSchema = textSchema.optional();

const identifierSchema = z.string().refine(isCanonicalResearchId, {
  message: "Invalid canonical research identifier.",
});

const slugSchema = z.string().refine(isCanonicalResearchSlug, {
  message: "Invalid canonical research slug.",
});

const textArraySchema = z.array(textSchema).max(MAX_COLLECTION_LENGTH);

const identifierArraySchema = z.array(identifierSchema).max(MAX_COLLECTION_LENGTH);

const displayOrderSchema = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);

const positiveIntegerSchema = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);

const imageDimensionSchema = z.number().int().min(1).max(MAX_IMAGE_DIMENSION);

const externalUrlSchema = z.string().refine(isSafeResearchExternalUrl, {
  message: "Invalid or unsafe external research URL.",
});

const downloadFileNameSchema = z.string().refine(isSafeResearchDownloadFileName, {
  message: "Invalid research document download filename.",
});

/*
 * Validate DOI syntax and reject whitespace and Unicode
 * Other-category characters, including control characters,
 * formatting characters and unpaired surrogates.
 *
 * The explicit character check also rejects a trailing
 * line terminator that could otherwise interact with the
 * regular expression's end-of-input assertion.
 *
 * DOI syntax validation does not verify that an identifier
 * resolves or refers to a genuine publication.
 */

const doiSchema = z
  .string()
  .min(1)
  .max(512)
  .regex(/^10\.\d{4,9}\/\S+$/u, {
    message: "Invalid DOI format.",
  })
  .refine((value) => !/[\s\p{C}]/u.test(value), {
    message: "Research DOI must not contain whitespace or disallowed Unicode characters.",
  });

/* =========================================================
   CONFIGURED CLASSIFICATION SCHEMAS
   ========================================================= */

function configuredKeySchema<T extends Record<string, unknown>>(definitions: T) {
  return z.custom<Extract<keyof T, string>>(
    (value) =>
      typeof value === "string" && Object.prototype.hasOwnProperty.call(definitions, value),
    {
      message: "Unknown research classification.",
    },
  );
}

const categorySchema = configuredKeySchema(RESEARCH_CATEGORIES);

const typeSchema = configuredKeySchema(RESEARCH_TYPE_LABELS);

const statusSchema = configuredKeySchema(RESEARCH_STATUS_LABELS);

const publicationStatusSchema = configuredKeySchema(RESEARCH_PUBLICATION_LABELS);

const verificationSchema = configuredKeySchema(RESEARCH_EVIDENCE_LABELS);

const validationSchema = configuredKeySchema(RESEARCH_VALIDATION_LABELS);

const approvalSchema = configuredKeySchema(RESEARCH_APPROVAL_LABELS);

const methodologyApproachSchema = configuredKeySchema(RESEARCH_METHODOLOGY_LABELS);

const technologyIdSchema = configuredKeySchema(RESEARCH_TECHNOLOGY_LABELS);

const technologyUsageSchema = configuredKeySchema(RESEARCH_TECHNOLOGY_USAGE_LABELS);

const imageKindSchema = configuredKeySchema(RESEARCH_IMAGE_KIND_LABELS);

const documentTypeSchema = configuredKeySchema(RESEARCH_DOCUMENT_TYPE_LABELS);

const referenceTypeSchema = z.enum([
  "journal-article",
  "conference-paper",
  "book",
  "thesis",
  "technical-standard",
  "government-publication",
  "technical-documentation",
  "website",
  "other",
]);

const evidenceTypeSchema = z.enum([
  "academic-document",
  "research-documentation",
  "literature",
  "conceptual-artefact",
  "prototype-documentation",
  "evaluation-report",
  "self-reported",
]);

/* =========================================================
   RESEARCH DATE VALIDATION
   ========================================================= */

/*
 * Research periods support dates at different precisions:
 *
 * YYYY
 * YYYY-MM
 * YYYY-MM-DD
 *
 * Unknown dates must be omitted rather than invented.
 */

function isValidResearchDate(value: string): boolean {
  if (!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/u.test(value) || value !== value.trim()) {
    return false;
  }

  const [yearPart, monthPart, dayPart] = value.split("-");

  const year = Number(yearPart);

  if (year < 1 || year > 9999) {
    return false;
  }

  if (monthPart === undefined) {
    return true;
  }

  const month = Number(monthPart);

  if (month < 1 || month > 12) {
    return false;
  }

  if (dayPart === undefined) {
    return true;
  }

  const day = Number(dayPart);

  const leapYear = year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);

  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  const maximumDay = daysInMonth[month - 1] ?? 0;

  return day >= 1 && day <= maximumDay;
}

const researchDateSchema = z.string().refine(isValidResearchDate, {
  message: "Invalid research date.",
});

const fullDateSchema = z
  .string()
  .refine((value) => value.length === 10 && isValidResearchDate(value), {
    message: "Expected a valid YYYY-MM-DD date.",
  });

/*
 * Compare date ranges without interpreting unknown months
 * or days as confirmed research dates.
 */

function earliestPossibleDate(value: string): string {
  if (value.length === 4) {
    return `${value}-01-01`;
  }

  if (value.length === 7) {
    return `${value}-01`;
  }

  return value;
}

function latestPossibleDate(value: string): string {
  if (value.length === 4) {
    return `${value}-12-31`;
  }

  if (value.length === 7) {
    const [yearPart, monthPart] = value.split("-");

    const year = Number(yearPart);

    const month = Number(monthPart);

    const leapYear = year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);

    const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    const maximumDay = daysInMonth[month - 1] ?? 0;

    return `${value}-${String(maximumDay).padStart(2, "0")}`;
  }

  return value;
}

/* =========================================================
   NESTED RESEARCH SCHEMAS
   ========================================================= */

const researchPeriodSchema = z.strictObject({
  startDate: researchDateSchema.optional(),

  endDate: researchDateSchema.optional(),

  label: optionalTextSchema,
});

const researchAcademicContextSchema = z.strictObject({
  programme: optionalTextSchema,

  moduleCode: optionalTextSchema,

  moduleName: optionalTextSchema,

  awardingInstitution: optionalTextSchema,

  deliveryInstitution: optionalTextSchema,

  academicYear: optionalTextSchema,
});

const researchTechnologySchema = z.strictObject({
  id: technologyIdSchema,

  usage: technologyUsageSchema,

  description: optionalTextSchema,

  relatedSkillId: identifierSchema.optional(),

  featured: z.boolean(),
});

const researchImageSchema = z.strictObject({
  id: identifierSchema,

  src: textSchema,

  alt: textSchema,

  width: imageDimensionSchema,

  height: imageDimensionSchema,

  caption: textSchema,

  kind: imageKindSchema,

  approval: approvalSchema,

  verification: verificationSchema,

  displayOrder: displayOrderSchema,
});

const researchReferenceSchema = z.strictObject({
  id: identifierSchema,

  type: referenceTypeSchema,

  citation: textSchema,

  title: textSchema,

  publicationYear: z.number().int().min(1).max(9999).optional(),

  doi: doiSchema.optional(),

  href: externalUrlSchema.optional(),

  approval: approvalSchema,

  verification: verificationSchema,

  displayOrder: displayOrderSchema,
});

const researchDocumentFields = {
  id: identifierSchema,

  title: textSchema,

  description: optionalTextSchema,

  type: documentTypeSchema,

  href: textSchema,

  mediaType: z.literal("application/pdf"),

  downloadFileName: downloadFileNameSchema.optional(),

  fileSizeBytes: positiveIntegerSchema.optional(),

  pageCount: positiveIntegerSchema.optional(),

  approval: approvalSchema,

  verification: verificationSchema,

  allowPreview: z.boolean(),

  allowDownload: z.boolean(),

  displayOrder: displayOrderSchema,
};

const localResearchDocumentSchema = z.strictObject({
  ...researchDocumentFields,

  source: z.literal("local"),
});

const externalResearchDocumentSchema = z.strictObject({
  ...researchDocumentFields,

  source: z.literal("external"),
});

const researchDocumentSchema = z.discriminatedUnion("source", [
  localResearchDocumentSchema,
  externalResearchDocumentSchema,
]);

const researchEvidenceSchema = z.strictObject({
  id: identifierSchema,

  type: evidenceTypeSchema,

  title: textSchema,

  description: textSchema,

  referenceIds: identifierArraySchema,

  documentIds: identifierArraySchema,

  imageIds: identifierArraySchema,

  verification: verificationSchema,

  approval: approvalSchema,

  displayOrder: displayOrderSchema,
});

const researchSectionSchema = z.strictObject({
  id: identifierSchema,

  title: textSchema,

  description: textSchema,

  referenceIds: identifierArraySchema,

  evidenceIds: identifierArraySchema,

  displayOrder: displayOrderSchema,
});

const researchMethodologySchema = z.strictObject({
  approach: methodologyApproachSchema,

  summary: textSchema,

  researchDesign: optionalTextSchema,

  dataCollection: optionalTextSchema,

  analysisApproach: optionalTextSchema,

  referenceIds: identifierArraySchema,

  evidenceIds: identifierArraySchema,
});

const researchConceptualFrameworkSchema = z.strictObject({
  title: textSchema,

  description: textSchema,

  diagramIds: identifierArraySchema,

  referenceIds: identifierArraySchema,

  evidenceIds: identifierArraySchema,
});

const researchFindingSchema = z.strictObject({
  id: identifierSchema,

  title: textSchema,

  description: textSchema,

  validation: validationSchema,

  verification: verificationSchema,

  referenceIds: identifierArraySchema,

  evidenceIds: identifierArraySchema,

  approval: approvalSchema,

  displayOrder: displayOrderSchema,
});

const researchSEOSchema = z.strictObject({
  title: optionalTextSchema,

  description: optionalTextSchema,

  keywords: textArraySchema,

  socialImageId: identifierSchema.optional(),

  indexable: z.boolean(),
});

/* =========================================================
   SCIENTIFIC VALIDATION CLASSIFICATION
   ========================================================= */

function isExperimentalValidation(validation: ResearchValidationStatus): boolean {
  return validation === "prototype-evaluated" || validation === "empirically-validated";
}

/* =========================================================
   COMPLETE RESEARCH RECORD SCHEMA
   ========================================================= */

export const researchRecordSchema = z
  .strictObject({
    id: identifierSchema,

    slug: slugSchema,

    title: textSchema,

    shortTitle: optionalTextSchema,

    subtitle: optionalTextSchema,

    summary: textSchema,

    description: textSchema,

    category: categorySchema,

    secondaryCategories: z.array(categorySchema).max(MAX_COLLECTION_LENGTH),

    type: typeSchema,

    status: statusSchema,

    publicationStatus: publicationStatusSchema,

    verification: verificationSchema,

    validation: validationSchema,

    period: researchPeriodSchema.optional(),

    academicContext: researchAcademicContextSchema.optional(),

    abstract: optionalTextSchema,

    background: optionalTextSchema,

    problemStatement: optionalTextSchema,

    aim: optionalTextSchema,

    researchQuestions: textArraySchema,

    objectives: textArraySchema,

    methodology: researchMethodologySchema.optional(),

    technologies: z.array(researchTechnologySchema).max(MAX_COLLECTION_LENGTH),

    literatureOverview: z.array(researchSectionSchema).max(MAX_COLLECTION_LENGTH),

    conceptualFramework: researchConceptualFrameworkSchema.optional(),

    findings: z.array(researchFindingSchema).max(MAX_COLLECTION_LENGTH),

    limitations: textArraySchema,

    ethicalConsiderations: textArraySchema,

    safetyConsiderations: textArraySchema,

    futureWork: textArraySchema,

    coverImage: researchImageSchema.optional(),

    gallery: z.array(researchImageSchema).max(MAX_COLLECTION_LENGTH),

    documents: z.array(researchDocumentSchema).max(MAX_COLLECTION_LENGTH),

    references: z.array(researchReferenceSchema).max(MAX_COLLECTION_LENGTH),

    evidence: z.array(researchEvidenceSchema).max(MAX_COLLECTION_LENGTH),

    relatedResearchIds: identifierArraySchema,

    relatedProjectIds: identifierArraySchema,

    relatedSkillIds: identifierArraySchema,

    featured: z.boolean(),

    displayOrder: displayOrderSchema,

    lastUpdated: fullDateSchema.optional(),

    seo: researchSEOSchema,
  })
  .superRefine((record, context) => {
    const addIssue = (path: (string | number)[], message: string): void => {
      context.addIssue({
        code: "custom",
        path,
        message,
      });
    };

    const checkApproval = (
      item: {
        readonly approval: ResearchApprovalStatus;
        readonly verification: ResearchEvidenceVerification;
      },
      path: (string | number)[],
    ): void => {
      if (item.approval === "approved" && item.verification === "pending-review") {
        addIssue(
          [...path, "verification"],
          "An approved item cannot remain pending evidence review.",
        );
      }
    };

    /* Publication and indexing consistency */

    if (
      record.publicationStatus === RESEARCH_CONFIG.publication.publicStatus &&
      record.verification === "pending-review"
    ) {
      addIssue(
        ["publicationStatus"],
        "Research pending evidence review cannot be approved for public display.",
      );
    }

    if (
      record.seo.indexable &&
      record.publicationStatus !== RESEARCH_CONFIG.publication.publicStatus
    ) {
      addIssue(["seo", "indexable"], "Unpublished research cannot be marked indexable.");
    }

    /* Research date-range consistency */

    if (record.period?.startDate && record.period.endDate) {
      const earliestStart = earliestPossibleDate(record.period.startDate);

      const latestEnd = latestPossibleDate(record.period.endDate);

      if (earliestStart > latestEnd) {
        addIssue(["period", "endDate"], "Research end date cannot precede its start date.");
      }
    }

    /* Cover image security and approval */

    if (record.coverImage) {
      if (!isSafeResearchImagePath(record.coverImage.src, record.slug)) {
        addIssue(["coverImage", "src"], "Invalid or unrelated research cover image path.");
      }

      checkApproval(record.coverImage, ["coverImage"]);
    }

    /* Gallery image security and approval */

    record.gallery.forEach((image, index) => {
      if (!isSafeResearchImagePath(image.src, record.slug)) {
        addIssue(["gallery", index, "src"], "Invalid or unrelated research gallery path.");
      }

      checkApproval(image, ["gallery", index]);
    });

    /* Supporting document security and approval */

    record.documents.forEach((document, index) => {
      if (!isSafeResearchDocumentHref(document.href, document.source, record.slug)) {
        addIssue(["documents", index, "href"], "Invalid or unsafe research document location.");
      }

      checkApproval(document, ["documents", index]);

      if (document.approval !== "approved") {
        if (document.allowPreview) {
          addIssue(
            ["documents", index, "allowPreview"],
            "Unapproved documents cannot enable previews.",
          );
        }

        if (document.allowDownload) {
          addIssue(
            ["documents", index, "allowDownload"],
            "Unapproved documents cannot enable downloads.",
          );
        }
      }
    });

    /* Reference and evidence approval consistency */

    record.references.forEach((reference, index) => {
      checkApproval(reference, ["references", index]);
    });

    record.evidence.forEach((evidence, index) => {
      checkApproval(evidence, ["evidence", index]);
    });

    /* Scientific validation consistency */

    if (
      record.validation === "literature-evaluated" ||
      isExperimentalValidation(record.validation)
    ) {
      if (record.verification !== "source-reviewed") {
        addIssue(["verification"], "Evaluated research requires reviewed supporting sources.");
      }

      const hasReviewedEvidence = record.evidence.some(
        (evidence) =>
          evidence.verification === "source-reviewed" && evidence.approval !== "rejected",
      );

      if (!hasReviewedEvidence) {
        addIssue(["evidence"], "Evaluated research requires supporting reviewed evidence.");
      }
    }

    if (isExperimentalValidation(record.validation)) {
      const methodologyApproach = record.methodology?.approach;

      if (methodologyApproach !== "primary-data" && methodologyApproach !== "mixed-data") {
        addIssue(
          ["validation"],
          "Original experimental validation requires a documented primary-data or mixed-data research methodology.",
        );
      }

      const hasEvaluationEvidence = record.evidence.some((evidence) => {
        if (evidence.verification !== "source-reviewed" || evidence.approval === "rejected") {
          return false;
        }

        if (record.validation === "empirically-validated") {
          return evidence.type === "evaluation-report";
        }

        return evidence.type === "prototype-documentation" || evidence.type === "evaluation-report";
      });

      if (!hasEvaluationEvidence) {
        addIssue(
          ["evidence"],
          "Experimental validation requires relevant reviewed evaluation evidence.",
        );
      }
    }

    /* Research finding consistency */

    record.findings.forEach((finding, index) => {
      checkApproval(finding, ["findings", index]);

      if (finding.approval === "approved") {
        if (finding.verification !== "source-reviewed") {
          addIssue(
            ["findings", index, "verification"],
            "Approved findings require reviewed supporting sources.",
          );
        }

        if (finding.referenceIds.length === 0 && finding.evidenceIds.length === 0) {
          addIssue(
            ["findings", index, "evidenceIds"],
            "Approved findings require supporting reference or evidence associations.",
          );
        }
      }

      if (isExperimentalValidation(finding.validation)) {
        if (finding.verification !== "source-reviewed") {
          addIssue(
            ["findings", index, "verification"],
            "Experimental findings require reviewed supporting sources.",
          );
        }

        if (finding.evidenceIds.length === 0) {
          addIssue(
            ["findings", index, "evidenceIds"],
            "Experimental findings require evaluation evidence associations.",
          );
        }

        if (!isExperimentalValidation(record.validation)) {
          addIssue(
            ["findings", index, "validation"],
            "Experimental findings are inconsistent with the research validation classification.",
          );
        }

        if (
          finding.validation === "empirically-validated" &&
          record.validation !== "empirically-validated"
        ) {
          addIssue(
            ["findings", index, "validation"],
            "Empirically validated findings require corresponding research-level validation.",
          );
        }
      }
    });
  }) satisfies z.ZodType<ResearchRecord>;

/* =========================================================
   PUBLIC VALIDATION FUNCTION
   ========================================================= */

/*
 * Accept unknown plain data and return a structured result.
 *
 * A successful result means that the record satisfies
 * this runtime schema and its record-level consistency
 * rules. It does not establish publication approval,
 * experimental effectiveness or asset existence.
 */

export function validateResearchRecord(input: unknown): ResearchValidationResult {
  const result = researchRecordSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      issues: result.error.issues.map((issue) => ({
        code: issue.code,
        path: issue.path.map((segment) => String(segment)),
        message: issue.message,
      })),
    };
  }

  return {
    success: true,
    record: result.data,
  };
}
