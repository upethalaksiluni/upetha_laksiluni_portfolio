// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MediaGallery, type MediaGalleryImage } from "@/components/media/MediaGallery";
import { ResumeCatalogue } from "@/components/sections/resume/ResumeCatalogue";
import type { ResumeDocument } from "@/lib/resumes/resumes.server";

afterEach(cleanup);

describe("Adaptive media grid", () => {
  it.each([0, 1, 2, 3, 4, 5, 7])("preserves exactly %i supplied images", (count) => {
    const images: MediaGalleryImage[] = Array.from({ length: count }, (_, i) => ({
      id: "fixture-" + i,
      src: "/images/projects/fixture-" + i + ".png",
      alt: "Test illustration " + i,
      width: i % 2 ? 800 : 1200,
      height: i % 2 ? 1200 : 800,
      metadata: "Conceptual illustration",
      caption: i % 2 ? "A longer caption for testing variable content." : "Short caption.",
    }));

    const { container } = render(
      <MediaGallery
        images={images}
        variant="project"
        title="Project gallery"
        emptyMessage="No images"
        enableKeyboardNavigation
      />,
    );
    const grid = container.querySelector("[data-gallery-grid]");
    if (!count) {
      expect(grid).toBeNull();
      expect(container.querySelector("[data-project-gallery-empty]")).not.toBeNull();
      return;
    }
    expect(grid?.getAttribute("data-gallery-count")).toBe(String(count));
    const cards = Array.from(grid?.querySelectorAll("[data-gallery-item]") ?? []);
    expect(cards).toHaveLength(count);
    expect(new Set(cards.map((card) => card.getAttribute("data-gallery-item"))).size).toBe(count);
    cards.forEach((card, i) => {
      expect(card.querySelector("[data-gallery-thumbnail] img")?.getAttribute("alt")).toBe(
        images[i]?.alt,
      );
      expect(card.querySelector("a")?.getAttribute("href")).toBe(images[i]?.src);
      expect(card.querySelector("[data-gallery-expand]")).not.toBeNull();
      expect(card.querySelector("figcaption")?.textContent).toContain(images[i]?.caption);
    });
  });
});

describe("General CV artwork", () => {
  const general: ResumeDocument = {
    filename: "Upetha_Laksiluni_Master_CV.pdf",
    role: null,
    href: "/documents/resumes/Upetha_Laksiluni_Master_CV.pdf",
    sizeBytes: 99836,
  };
  const role: ResumeDocument = {
    filename: "Upetha_Laksiluni_Backend_Developer.pdf",
    role: "Backend Developer",
    href: "/documents/resumes/Upetha_Laksiluni_Backend_Developer.pdf",
    sizeBytes: 96833,
  };

  it("uses the supplied image once and preserves profile portrait and PDF actions", () => {
    const { container } = render(<ResumeCatalogue documents={[general, role]} />);
    const artwork = container.querySelectorAll("[data-general-resume-image] img");
    expect(artwork).toHaveLength(1);
    expect(decodeURIComponent(artwork[0]?.getAttribute("src") ?? "")).toContain(
      "/images/resume/resume_image1.png",
    );
    expect(container.querySelector("[data-profile-portrait='resume'] img")).not.toBeNull();
    expect(container.querySelectorAll("[data-resume-document] a[download]")).toHaveLength(2);
    expect(container.querySelectorAll("[data-resume-document] a[target='_blank']")).toHaveLength(2);
  });

  it("does not show the general image when the general CV is unavailable", () => {
    const { container } = render(<ResumeCatalogue documents={[role]} />);
    expect(container.querySelector("[data-general-resume-image]")).toBeNull();
    expect(container.querySelectorAll("[data-resume-document]")).toHaveLength(1);
  });
});
