import { describe, expect, it } from "vitest";

import { RESEARCH_RECORDS } from "@/content/research";

import { getPublicResearchCatalogue } from "@/content/research/public.server";

import { applyResearchPublicationReview } from "@/content/research/publication-review.server";

describe("Owner-approved research publication", () => {
  it("publishes exactly the three reviewed conceptual summaries", () => {
    const records = getPublicResearchCatalogue();

    expect(records.map((record) => record.slug).sort()).toEqual([
      "ar-ai-residential-planning",
      "decoy-stego-cryptography",
      "wearable-ballistic-protection",
    ]);

    expect(records.every((record) => record.publicationStatus === "approved-public")).toBe(true);

    expect(records.every((record) => record.validation === "conceptual-only")).toBe(true);

    expect(records.every((record) => record.documents.length === 0)).toBe(true);

    expect(records.every((record) => record.references.length === 0)).toBe(true);

    expect(records.every((record) => record.findings.length === 0)).toBe(true);

    expect(RESEARCH_RECORDS.every((record) => record.publicationStatus === "draft")).toBe(true);
  });

  it("does not automatically publish changed draft content", () => {
    const record = RESEARCH_RECORDS.find((item) => item.slug === "wearable-ballistic-protection");

    if (!record) {
      throw new Error("Expected reviewed wearable research record is missing.");
    }

    const changed = {
      ...record,
      title: `${record.title} (changed)`,
    };

    const reviewed = applyResearchPublicationReview([changed]);

    expect(reviewed).toHaveLength(1);

    expect(reviewed).toEqual([changed]);

    expect(reviewed[0]?.publicationStatus).toBe("draft");
  });

  it("preserves the ongoing dissertation and secondary-data methodology", () => {
    const dissertation = getPublicResearchCatalogue().find(
      (record) => record.slug === "decoy-stego-cryptography",
    );

    expect(dissertation).toBeDefined();

    expect(dissertation?.status).toBe("ongoing");

    expect(dissertation?.methodology?.approach).toBe("secondary-data-only");

    expect(dissertation?.researchQuestions.length).toBeGreaterThan(0);

    expect(dissertation?.objectives.length).toBeGreaterThan(0);

    expect(dissertation?.literatureOverview.length).toBeGreaterThan(0);
  });
});
