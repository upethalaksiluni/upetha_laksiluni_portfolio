// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, within } from "@testing-library/react";
import { ServiceDetail } from "@/components/sections/services/ServiceDetail";
import { ResearchDetail } from "@/components/sections/research/ResearchDetail";
import { SERVICES } from "@/content/services/catalogue";
import { getPublicResearchCatalogue } from "@/content/research/public.server";

afterEach(cleanup);

describe("Detail-page editorial layout contracts", () => {
  it.each(SERVICES.map((service) => [service.slug, service] as const))(
    "retains all related records and detail sections for %s",
    (_slug, service) => {
      const { container } = render(<ServiceDetail service={service} />);
      const detail = container.querySelector("[data-service-detail]");
      if (!detail) throw new Error("Missing service detail");
      expect(detail.querySelectorAll('[data-detail-card-grid="pair"]')).toHaveLength(2);
      expect(detail.querySelectorAll('[data-detail-card-grid="approach"] > li')).toHaveLength(6);
      const projects = detail.querySelector<HTMLElement>("[data-service-related-work]");
      if (!projects) throw new Error("Missing related work panel");
      expect(projects.querySelectorAll('[data-detail-card-grid="related"] > article')).toHaveLength(
        service.projects.length,
      );
      expect(within(projects).getByRole("link", { name: "Explore skills" })).toBeTruthy();
      expect(detail.querySelector("[data-service-detail-cta]")).not.toBeNull();
      expect(detail.querySelector("[data-balanced-grid]")).toBeNull();
    },
  );

  it.each(getPublicResearchCatalogue().map((research) => [research.slug, research] as const))(
    "preserves the notice, facts and technology inventory for %s",
    (_slug, research) => {
      const { container } = render(<ResearchDetail research={research} />);
      const header = container.querySelector("[data-research-detail] > header");
      if (!header) throw new Error("Missing research header");
      expect(header.querySelectorAll('[data-detail-card-grid="facts"] > div')).toHaveLength(4);
      expect(
        header.querySelector("[data-research-validation-note]")?.textContent?.trim(),
      ).toBeTruthy();
      expect(
        container.querySelectorAll('[data-detail-card-grid="research-entries"] > div'),
      ).toHaveLength(research.technologies.length);
      expect(container.querySelector("[data-locked-document]")).toBeNull();
    },
  );
});
