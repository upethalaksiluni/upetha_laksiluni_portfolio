// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

import CredentialsPage from "@/app/credentials/page";
import {
  CredentialExcerpt,
  hasCredentialExcerpt,
} from "@/components/sections/credentials/CredentialExcerpt";

afterEach(cleanup);

const credentialIds = [
  "higher-diploma",
  "aws-academy-cloud-foundations",
  "generative-ai-llm-learning",
  "sqlite-node-learning",
  "linux-beginners-learning",
];

const landscapeIds = [
  "generative-ai-llm-learning",
  "sqlite-node-learning",
  "linux-beginners-learning",
];

describe("Optimised credential document previews", () => {
  it("registers five approved document previews", () => {
    for (const id of credentialIds) {
      expect(hasCredentialExcerpt(id)).toBe(true);
    }
  });

  it("rejects unknown credential records", () => {
    expect(hasCredentialExcerpt("unknown")).toBe(false);

    const { container } = render(<CredentialExcerpt credentialId="unknown" />);

    expect(container.firstChild).toBeNull();
  });

  it("renders exactly five public previews", () => {
    const { container } = render(<CredentialsPage />);

    expect(container.querySelectorAll("[data-credential-excerpt]")).toHaveLength(5);
  });

  it("uses optimised JPEG document links", () => {
    const { container } = render(<CredentialsPage />);

    for (const id of credentialIds) {
      const figure = container.querySelector(`[data-credential-excerpt="${id}"]`);

      expect(figure).not.toBeNull();

      const link = within(figure as HTMLElement).getByRole("link");

      expect(link.getAttribute("href")).toBe(`/images/credentials/${id}.jpg`);

      expect(link.getAttribute("target")).toBe("_blank");

      expect(link.getAttribute("rel")).toContain("noopener");
    }
  });

  it("preserves self-reported course classifications", () => {
    const { container } = render(<CredentialsPage />);

    expect(
      container.querySelectorAll('[data-credential-record][data-evidence="self-reported"]'),
    ).toHaveLength(3);
  });

  it("provides meaningful image descriptions", () => {
    render(<CredentialsPage />);

    const images = screen
      .getAllByRole("img")
      .filter((image) => image.closest("[data-credential-excerpt]"));

    expect(images).toHaveLength(5);

    for (const image of images) {
      expect(image.getAttribute("alt")?.length).toBeGreaterThan(15);
    }
  });

  it("provides landscape Alison certificate previews", () => {
    const { container } = render(<CredentialsPage />);

    for (const id of landscapeIds) {
      const image = container.querySelector(`[data-credential-excerpt="${id}"] img`);

      expect(image).not.toBeNull();

      expect(Number(image?.getAttribute("width"))).toBeGreaterThan(
        Number(image?.getAttribute("height")),
      );
    }
  });

  it("limits image dimensions to 2200 pixels", () => {
    const { container } = render(<CredentialsPage />);

    const images = container.querySelectorAll("[data-credential-excerpt] img");

    expect(images).toHaveLength(5);

    for (const image of images) {
      const width = Number(image.getAttribute("width"));

      const height = Number(image.getAttribute("height"));

      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);

      expect(width).toBeLessThanOrEqual(2200);
      expect(height).toBeLessThanOrEqual(2200);
    }
  });

  it("keeps private document downloads unavailable", () => {
    const { container } = render(<CredentialsPage />);

    expect(
      container.querySelector('a[href$=".pdf"], iframe, embed, object, [download]'),
    ).toBeNull();
  });
});
