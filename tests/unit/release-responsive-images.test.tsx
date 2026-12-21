// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import CredentialsPage from "@/app/credentials/page";
import { LeadershipOverview } from "@/components/sections/leadership/LeadershipOverview";
import { GitHubOverview } from "@/components/sections/github/GitHubOverview";
import { ServiceCatalogueExplorer } from "@/components/sections/services/ServiceCatalogueExplorer";
import { EMPTY_GITHUB_CACHE } from "@/lib/github/github-cache";

afterEach(cleanup);

function verifyResponsiveImages(
  container: HTMLElement,
  selector: string,
  directory: string,
  count: number,
) {
  const images = [...container.querySelectorAll<HTMLImageElement>(selector)];
  expect(images).toHaveLength(count);
  for (const image of images) {
    const delivery = new URL(image.getAttribute("src") ?? "", "http://127.0.0.1:3000");
    expect(delivery.pathname).toBe("/_next/image");
    expect(delivery.searchParams.get("url")).toMatch(new RegExp("^/images/" + directory + "/"));
    expect(Number(delivery.searchParams.get("w"))).toBeGreaterThan(0);
    expect(image.getAttribute("srcset")).toBeTruthy();
    expect(image.getAttribute("sizes")).toBeTruthy();
    expect(image.alt).toBeTruthy();
  }
}

describe("Release responsive images", () => {
  it("optimizes all three leadership illustrations", () => {
    const { container } = render(<LeadershipOverview />);
    verifyResponsiveImages(container, "[data-portfolio-illustration] img", "leadership", 3);
  });
  it("optimizes all three GitHub illustrations without changing repository data", () => {
    const { container } = render(<GitHubOverview cache={EMPTY_GITHUB_CACHE} />);
    verifyResponsiveImages(container, "[data-portfolio-illustration] img", "github", 3);
  });
  it("optimizes five credential thumbnails but keeps original public document links", () => {
    const { container } = render(<CredentialsPage />);
    verifyResponsiveImages(container, "[data-credential-excerpt] img", "credentials", 5);
    for (const figure of container.querySelectorAll("[data-credential-excerpt]")) {
      const image = figure.querySelector("img");
      const delivery = new URL(image?.getAttribute("src") ?? "", "http://127.0.0.1:3000");
      expect(figure.querySelector("a")?.getAttribute("href")).toBe(
        delivery.searchParams.get("url"),
      );
    }
  });
  it("optimizes all 25 service-card thumbnails with a compact image candidate on mobile", () => {
    const { container } = render(<ServiceCatalogueExplorer />);
    verifyResponsiveImages(container, "[data-service-card] img", "services/optimized", 25);
    for (const image of container.querySelectorAll("[data-service-card] img")) {
      expect(image.getAttribute("sizes")).toContain("(max-width: 640px) 92px");
    }
  });
});
