// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import ResearchPaperPage, { generateStaticParams } from "@/app/research/[slug]/paper/page";
import { ResearchDetail } from "@/components/sections/research/ResearchDetail";
import { getPublicResearchCatalogue } from "@/content/research/public.server";

afterEach(cleanup);

describe("Dedicated research paper reader", () => {
  const slugs = [
    "wearable-ballistic-protection",
    "decoy-stego-cryptography",
    "ar-ai-residential-planning",
  ];

  it("generates a reader only for the public paper catalogue", () => {
    expect(
      generateStaticParams()
        .map(({ slug }) => slug)
        .sort(),
    ).toEqual([...slugs].sort());
  });

  for (const slug of slugs) {
    it("keeps the research detail public for " + slug, () => {
      const research = getPublicResearchCatalogue().find((item) => item.slug === slug);
      if (!research) throw new Error("Missing public research: " + slug);

      const { container } = render(<ResearchDetail research={research} />);
      expect(screen.getByRole("link", { name: "View research paper" }).getAttribute("href")).toBe(
        "/research/" + slug + "/paper",
      );
      expect(container.querySelector("[data-research-paper-access]")).toBeNull();
      expect(container.querySelector("[data-locked-document]")).toBeNull();
      const grid = container.querySelector("[data-research-considerations]");
      expect(grid).not.toBeNull();
      expect(grid?.querySelectorAll("section").length).toBeGreaterThan(0);
    });

    it("renders the preview and locked portion only in the reader for " + slug, async () => {
      const { container } = render(await ResearchPaperPage({ params: Promise.resolve({ slug }) }));
      expect(screen.getByRole("heading", { name: "Research paper preview" })).toBeTruthy();
      expect(
        screen.getByRole("link", { name: "Back to research details" }).getAttribute("href"),
      ).toBe("/research/" + slug);
      expect(container.querySelector("[data-research-document]")).not.toBeNull();
      expect(container.querySelector("[data-locked-document]")).not.toBeNull();
      expect(container.querySelector("iframe, embed, object")).toBeNull();
      expect(container.querySelector('a[href$=".pdf"]')).toBeNull();
      expect(screen.queryByRole("link", { name: "Request purchase" })).toBeNull();
    });
  }

  it("rejects an unknown slug", async () => {
    await expect(
      ResearchPaperPage({ params: Promise.resolve({ slug: "unknown-research" }) }),
    ).rejects.toThrow();
  });
});
