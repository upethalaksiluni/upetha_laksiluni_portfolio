// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import LeadershipPage from "@/app/leadership/page";
import { GitHubOverview } from "@/components/sections/github/GitHubOverview";
import { GitHubRepositoryExplorer } from "@/components/sections/github/GitHubRepositoryExplorer";
import {
  EMPTY_GITHUB_CACHE,
  type GitHubCache,
  type GitHubRepository,
} from "@/lib/github/github-cache";

afterEach(cleanup);

function makeRepositories(): GitHubRepository[] {
  return Array.from({ length: 13 }, (_, index) => ({
    id: index + 1,
    name: `example-${String(index + 1).padStart(2, "0")}`,
    description: index === 4 ? "Unique search phrase" : "Test repository",
    language: index % 2 === 0 ? "Java" : "TypeScript",
    stars: index,
    forks: index === 0 ? 1 : 0,
    updatedAt: "2026-12-01T12:00:00Z",
    archived: index === 11,
    fork: index === 12,
  }));
}

function makeCache(): GitHubCache {
  return {
    version: 1,
    username: "upethalaksiluni",
    fetchedAt: "2026-12-17T12:00:00Z",
    repositories: makeRepositories(),
  };
}

describe("Leadership and GitHub presentation", () => {
  it("keeps both leadership records and three labelled illustrations", () => {
    const { container } = render(<LeadershipPage />);
    expect(container.querySelectorAll("[data-leadership-record]")).toHaveLength(2);
    const figures = [...container.querySelectorAll("[data-portfolio-illustration]")];
    expect(figures).toHaveLength(3);
    for (const figure of figures) {
      expect(figure.querySelector("img")?.getAttribute("alt")).toBeTruthy();
      expect(figure.querySelector("figcaption")?.textContent).toMatch(/illustrat/i);
    }
  });

  it("renders three GitHub illustrations and real snapshot figures", () => {
    const { container } = render(<GitHubOverview cache={makeCache()} />);
    expect(container.querySelectorAll("[data-portfolio-illustration]")).toHaveLength(3);
    expect(container.querySelector("[data-github-total]")?.textContent).toBe("13");
    expect(container.querySelectorAll("meter")).toHaveLength(2);
  });

  it("preserves the honest unavailable state", () => {
    const { container } = render(<GitHubOverview cache={EMPTY_GITHUB_CACHE} />);
    expect(container.querySelector("[data-github-offline]")).not.toBeNull();
    expect(container.querySelector("[data-github-total]")).toBeNull();
  });

  it("searches names, descriptions and languages", () => {
    const { container } = render(<GitHubRepositoryExplorer repositories={makeRepositories()} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Unique search phrase" } });
    expect(container.querySelectorAll("[data-repository-id]")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "example-05" })).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "not-a-repository" } });
    expect(container.querySelectorAll("[data-repository-id]")).toHaveLength(0);
    expect(screen.getByText("No matching repositories")).toBeTruthy();
  });

  it("filters repository provenance and primary language", () => {
    const { container } = render(<GitHubRepositoryExplorer repositories={makeRepositories()} />);
    fireEvent.change(screen.getByLabelText("Repository status"), { target: { value: "fork" } });
    expect(container.querySelectorAll("[data-repo-kind='fork']")).toHaveLength(1);
    expect(container.querySelectorAll("[data-repository-id]")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    fireEvent.change(screen.getByLabelText("Primary language"), {
      target: { value: "TypeScript" },
    });
    expect(container.querySelectorAll("[data-repository-id]")).toHaveLength(6);
  });

  it("paginates the collection and resets to the first page", () => {
    const { container } = render(<GitHubRepositoryExplorer repositories={makeRepositories()} />);
    const inventory = container.querySelector("[data-github-inventory]") as HTMLElement;
    expect(inventory.querySelectorAll("[data-repository-id]")).toHaveLength(9);
    fireEvent.click(within(inventory).getByRole("button", { name: "Next page" }));
    expect(inventory.querySelectorAll("[data-repository-id]")).toHaveLength(4);
    expect(screen.getByText("Page 2 of 2")).toBeTruthy();
    fireEvent.click(within(inventory).getByRole("button", { name: "Reset filters" }));
    expect(inventory.querySelectorAll("[data-repository-id]")).toHaveLength(9);
  });

  it("sorts by the actual star counts", () => {
    const { container } = render(<GitHubRepositoryExplorer repositories={makeRepositories()} />);
    fireEvent.change(screen.getByLabelText("Sort repositories"), { target: { value: "stars" } });
    expect(
      container.querySelector("[data-repository-id]")?.getAttribute("data-repository-id"),
    ).toBe("13");
  });
});
