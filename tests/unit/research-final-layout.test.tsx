// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { ResearchDetail } from "@/components/sections/research/ResearchDetail";
import { getResearchSectionImage } from "@/components/sections/research/ResearchEditorialLayout";
import { getPublicResearchCatalogue } from "@/content/research/public.server";

afterEach(cleanup);

describe("Final research editorial integration", () => {
  const cases = [
    {
      slug: "wearable-ballistic-protection",
      limitations: "wearable-design",
      future: "wearable-overview",
    },
    {
      slug: "decoy-stego-cryptography",
      limitations: "communication-concept",
      future: "cybersecurity-context",
    },
    {
      slug: "ar-ai-residential-planning",
      limitations: "architect-planning",
      future: "family-planning",
    },
  ] as const;

  for (const item of cases) {
    it("renders section illustrations for " + item.slug, () => {
      const research = getPublicResearchCatalogue().find((record) => record.slug === item.slug);

      if (!research) {
        throw new Error("Published research missing: " + item.slug);
      }

      const limitations = getResearchSectionImage(research, "limitations");

      const future = getResearchSectionImage(research, "future-work");

      expect(limitations?.id).toBe(item.limitations);
      expect(future?.id).toBe(item.future);
      expect(limitations?.approval).toBe("approved");
      expect(future?.approval).toBe("approved");

      const { container } = render(<ResearchDetail research={research} />);

      expect(
        container.querySelector("#research-limitations [data-research-editorial] img"),
      ).not.toBeNull();

      expect(container.querySelector("#future-work [data-research-editorial] img")).not.toBeNull();

      expect(container.querySelector("[data-locked-document]")).toBeNull();

      expect(
        screen.getByRole("link", {
          name: "View research paper",
        }),
      ).toBeTruthy();
    });
  }

  it("publishes only approved additional research images", () => {
    const catalogue = getPublicResearchCatalogue();

    const records = [
      ["ar-ai-residential-planning", "architect-planning"],
      ["ar-ai-residential-planning", "family-planning"],
      ["decoy-stego-cryptography", "cybersecurity-context"],
    ] as const;

    for (const [slug, id] of records) {
      const research = catalogue.find((record) => record.slug === slug);

      const image = research?.gallery.find((entry) => entry.id === id);

      if (!image) {
        throw new Error("Approved image missing: " + id);
      }

      expect(image.approval).toBe("approved");
      expect(image.kind).toBe("conceptual-illustration");
      expect(image.caption).toContain("AI-generated");

      expect(existsSync(resolve("public", image.src.slice(1)))).toBe(true);
    }
  });
});
