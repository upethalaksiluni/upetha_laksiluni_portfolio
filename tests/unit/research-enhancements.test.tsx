// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import {
  getResearchSectionImage,
  ResearchEditorialLayout,
} from "@/components/sections/research/ResearchEditorialLayout";
import { ResearchPaperAccess } from "@/components/sections/research/ResearchPaperAccess";
import {
  getResearchPaperAccess,
  getResearchPurchaseHref,
  type ResearchPurchase,
} from "@/content/research/paper-access.server";
import { getPublicResearchCatalogue } from "@/content/research/public.server";

afterEach(cleanup);

describe("Research editorial layout and paper access", () => {
  const studies = [
    ["wearable-ballistic-protection", "wearable-overview", "wearable-design"],
    ["decoy-stego-cryptography", "communication-concept", undefined],
    ["ar-ai-residential-planning", "residential-ai", "residential-ar"],
  ] as const;

  for (const [slug, overviewId, frameworkId] of studies) {
    it("uses approved section illustrations for " + slug, () => {
      const research = getPublicResearchCatalogue().find((item) => item.slug === slug);
      if (!research) throw new Error("Published study missing: " + slug);
      const image = getResearchSectionImage(research, "overview");

      expect(image?.id).toBe(overviewId);
      expect(image?.approval).toBe("approved");
      expect(getResearchSectionImage(research, "framework")?.id).toBe(frameworkId);

      if (!image) throw new Error("Approved overview image missing");
      render(
        <ResearchEditorialLayout image={image}>
          <p>Example section text</p>
        </ResearchEditorialLayout>,
      );
      expect(screen.getByRole("img", { name: image.alt })).toBeTruthy();
      expect(screen.getByText("Example section text")).toBeTruthy();
    });

    it("renders free previews with sales closed for " + slug, () => {
      const research = getPublicResearchCatalogue().find((item) => item.slug === slug);
      if (!research) throw new Error("Published study missing: " + slug);
      render(<ResearchPaperAccess research={research} />);

      expect(screen.getByRole("heading", { name: "Research paper preview" })).toBeTruthy();
      expect(screen.getByText("Not currently available for purchase")).toBeTruthy();
      expect(screen.getByText("Price negotiable")).toBeTruthy();
      expect(screen.getByText("Restricted full-paper access")).toBeTruthy();
      expect(screen.queryByRole("link", { name: "Request purchase" })).toBeNull();
      expect(getResearchPaperAccess(slug)?.purchase.status).toBe("unavailable");
    });
  }

  it("rejects unknown and inherited catalogue keys", () => {
    expect(getResearchPaperAccess("unknown-research")).toBeUndefined();
    expect(getResearchPaperAccess("constructor")).toBeUndefined();
  });

  it("does not create a purchase link for an unavailable paper", () => {
    expect(
      getResearchPurchaseHref({ status: "unavailable", message: "Pending" }, "Test study"),
    ).toBeNull();
  });

  it("encodes manual enquiries and rejects an invalid sales address", () => {
    const purchase: ResearchPurchase = {
      status: "enquiry",
      email: "sales@example.com",
      edition: "Version 1",
    };
    const href = getResearchPurchaseHref(purchase, "Research & Innovation");
    expect(href).toContain("mailto:sales@example.com?");
    expect(href).toContain("Research%20%26%20Innovation");
    expect(
      getResearchPurchaseHref(
        { ...purchase, email: "sales@example.com?bcc=a@example.com" },
        "Test",
      ),
    ).toBeNull();
  });
});
