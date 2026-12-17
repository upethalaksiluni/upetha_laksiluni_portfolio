// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { GitHubOverview } from "@/components/sections/github/GitHubOverview";

import GitHubPage from "@/app/github/page";

import {
  EMPTY_GITHUB_CACHE,
  githubCacheSchema,
  readGitHubCache,
  splitRepositories,
  type GitHubCache,
  type GitHubRepository,
} from "@/lib/github/github-cache";

import { ALL_NAVIGATION_ITEMS } from "@/config/navigation.config";

afterEach(cleanup);

function createRepository(overrides: Partial<GitHubRepository> = {}): GitHubRepository {
  return {
    id: 1,
    name: "SkillBridgeAI-Backend",
    description: "Example repository used only in tests.",
    language: "Java",
    stars: 2,
    forks: 1,
    updatedAt: "2026-12-01T12:00:00Z",
    archived: false,
    fork: false,
    ...overrides,
  };
}

function createCache(repositories: GitHubRepository[]): GitHubCache {
  return {
    version: 1,
    username: "upethalaksiluni",
    fetchedAt: "2026-12-17T12:00:00Z",
    repositories,
  };
}

describe("GitHub repository integration", () => {
  it("renders the GitHub page", () => {
    const { container } = render(<GitHubPage />);

    expect(container.querySelector("[data-github-page]")).not.toBeNull();
  });

  it("provides an honest unsynchronized state", () => {
    const { container } = render(<GitHubOverview cache={EMPTY_GITHUB_CACHE} />);

    expect(container.querySelector("[data-github-offline]")).not.toBeNull();

    expect(container.querySelector("[data-github-total]")).toBeNull();
  });

  it("renders genuine snapshot values", () => {
    const { container } = render(<GitHubOverview cache={createCache([createRepository()])} />);

    expect(container.querySelector("[data-github-total]")?.textContent).toBe("1");

    expect(screen.getByText("2 stars")).toBeTruthy();

    expect(screen.getByText("1 fork")).toBeTruthy();
  });

  it("recognizes curated portfolio repositories", () => {
    const { container } = render(<GitHubOverview cache={createCache([createRepository()])} />);

    expect(container.querySelector("[data-github-featured] a")?.getAttribute("href")).toBe(
      "https://github.com/upethalaksiluni/SkillBridgeAI-Backend",
    );
  });

  it("separates active, archived and forked repositories", () => {
    const groups = splitRepositories([
      createRepository(),
      createRepository({
        id: 2,
        name: "archived-repository",
        archived: true,
      }),
      createRepository({
        id: 3,
        name: "forked-repository",
        fork: true,
      }),
    ]);

    expect(groups.active).toHaveLength(1);
    expect(groups.archived).toHaveLength(1);
    expect(groups.forks).toHaveLength(1);
  });

  it("rejects duplicate repository records", () => {
    expect(
      githubCacheSchema.safeParse(createCache([createRepository(), createRepository()])).success,
    ).toBe(false);
  });

  it("rejects malformed cache data instead of displaying it", () => {
    expect(
      readGitHubCache({
        username: "unexpected-account",
      }),
    ).toEqual(EMPTY_GITHUB_CACHE);
  });

  it("rejects records containing unexpected private fields", () => {
    const cache = createCache([createRepository()]);

    expect(
      githubCacheSchema.safeParse({
        ...cache,
        token: "not-a-real-token",
      }).success,
    ).toBe(false);
  });

  it("distinguishes an empty successful snapshot from an unavailable snapshot", () => {
    const { container } = render(<GitHubOverview cache={createCache([])} />);

    expect(container.querySelector("[data-github-snapshot]")).not.toBeNull();

    expect(container.querySelector("[data-github-total]")?.textContent).toBe("0");
  });

  it("marks GitHub navigation as available", () => {
    const navigation = ALL_NAVIGATION_ITEMS.find((item) => item.id === "github");

    expect(navigation?.availability).toBe("available");

    expect(navigation?.href).toBe("/github");
  });
});
