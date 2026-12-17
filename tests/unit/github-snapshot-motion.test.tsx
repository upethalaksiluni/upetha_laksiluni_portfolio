// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { GitHubSnapshotMetrics } from "@/components/sections/github/GitHubSnapshotMetrics";

afterEach(cleanup);

const snapshot = {
  total: 5,
  active: 3,
  archived: 1,
  forked: 1,
  languages: [
    ["Java", 2],
    ["Python", 1],
  ] as const,
  knownLanguageCount: 3,
};

describe("GitHub snapshot animation", () => {
  it("renders genuine repository counts before animation", () => {
    const { container } = render(<GitHubSnapshotMetrics {...snapshot} />);

    const values = Array.from(container.querySelectorAll("[data-github-counter]")).map(
      (element) => element.textContent,
    );

    expect(values).toEqual(["5", "3", "2", "1"]);
  });

  it("preserves the existing total repository selector", () => {
    const { container } = render(<GitHubSnapshotMetrics {...snapshot} />);

    expect(container.querySelector("[data-github-total]")?.textContent).toBe("5");
  });

  it("keeps animated digits hidden from assistive technology", () => {
    const { container } = render(<GitHubSnapshotMetrics {...snapshot} />);

    const values = container.querySelectorAll("[data-github-counter-live]");

    expect(values).toHaveLength(4);

    for (const value of values) {
      expect(value.getAttribute("aria-hidden")).toBe("true");
      expect(value.textContent).toBe("");
    }
  });

  it("preserves accurate semantic language meter values", () => {
    const { container } = render(<GitHubSnapshotMetrics {...snapshot} />);

    const meters = Array.from(container.querySelectorAll("meter"));

    expect(meters.map((meter) => meter.value)).toEqual([2, 1]);
    expect(meters.map((meter) => meter.max)).toEqual([3, 3]);
  });

  it("uses a safe static presentation without an animation provider", () => {
    const { container } = render(<GitHubSnapshotMetrics {...snapshot} />);

    expect(
      container.querySelector("[data-github-metric-grid]")?.getAttribute("data-github-motion"),
    ).toBe("static");
  });

  it("handles an empty successful snapshot without invented figures", () => {
    const { container } = render(
      <GitHubSnapshotMetrics
        total={0}
        active={0}
        archived={0}
        forked={0}
        languages={[]}
        knownLanguageCount={0}
      />,
    );

    expect(container.querySelector("[data-github-total]")?.textContent).toBe("0");

    expect(container.querySelectorAll("meter")).toHaveLength(0);

    expect(container.querySelector("[data-github-language-bars]")).toBeNull();
  });
});
