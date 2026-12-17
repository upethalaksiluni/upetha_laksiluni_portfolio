import "server-only";

import { createHash } from "node:crypto";

import type { ResearchRecord } from "@/types/research";

import { APPROVED_RESEARCH_MEDIA } from "./approved-media.server";

/*
 * Owner-approved public summaries, pinned to the reviewed draft contents.
 * Drafts remain the internal source of truth. Edits to a reviewed draft
 * require a new publication review; they never become public automatically.
 */
const REVIEWED_DIGESTS: Readonly<Record<string, string>> = {
  "wearable-ballistic-protection":
    "038a7ffdc3954d04e720ecf089141d7f2846e07a695e94c1657aa53f51c0f0fe",
  "decoy-stego-cryptography": "f261b081c5454d8c751a3f1b933c07756c00d7ed4130d17fec0bdd6efda59715",
  "ar-ai-residential-planning": "1b388f67ed310424017eeea398eef2c88279c30e8884ca09c8e7f957d5c0c42d",
};

function contentDigest(record: ResearchRecord): string {
  const canonical = JSON.stringify(record, (_key, value: unknown) => {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      return Object.fromEntries(
        Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
      );
    }
    return value;
  });

  return createHash("sha256").update(canonical).digest("hex");
}

export function applyResearchPublicationReview(
  records: readonly ResearchRecord[],
): readonly ResearchRecord[] {
  return records.map((record): ResearchRecord => {
    const expected = REVIEWED_DIGESTS[record.id];

    if (!expected || record.publicationStatus !== "draft" || contentDigest(record) !== expected) {
      return record;
    }

    const media = APPROVED_RESEARCH_MEDIA[record.id];

    const evidence = record.evidence.map((item) =>
      record.id === "decoy-stego-cryptography" &&
      (item.id === "dissertation-proposal-review" ||
        item.id === "dissertation-presentation-review") &&
      item.verification === "source-reviewed"
        ? {
            ...item,
            approval: "approved" as const,
            // These public summaries describe the reviewed proposal, not
            // the unverified bibliography or the private academic PDFs.
            referenceIds: [],
            documentIds: [],
            imageIds: [],
          }
        : item,
    );

    /*
     * Publish only the existing high-level research prose and the
     * explicitly selected conceptual media. Do not promote pending
     * references, academic documents or scientific validation.
     */
    return {
      ...record,
      publicationStatus: "approved-public",
      ...(media?.coverImage ? { coverImage: media.coverImage } : {}),
      gallery: media?.gallery ?? [],
      evidence,
      seo: {
        ...record.seo,
        indexable: true,
        ...(media?.coverImage ? { socialImageId: media.coverImage.id } : {}),
      },
    };
  });
}
