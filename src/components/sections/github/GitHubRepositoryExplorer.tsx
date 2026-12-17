"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, BookOpen, GitFork, Search, Star } from "lucide-react";
import type { GitHubRepository } from "@/lib/github/github-cache";

import styles from "./GitHubOverview.module.css";

const PAGE_SIZE = 9;

const subscribe = () => () => undefined;
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

type RepositoryStatus = "all" | "original" | "fork" | "archived";
type SortOrder = "recent" | "name" | "stars";

const initialFilters = {
  query: "",
  status: "all" as RepositoryStatus,
  language: "",
  sort: "recent" as SortOrder,
  page: 1,
};

function repositoryKind(repository: GitHubRepository): Exclude<RepositoryStatus, "all"> {
  return repository.fork ? "fork" : repository.archived ? "archived" : "original";
}

function repositoryDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function compareRecent(a: GitHubRepository, b: GitHubRepository) {
  return Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || a.id - b.id;
}

function RepositoryCard({ repository }: { readonly repository: GitHubRepository }) {
  const kind = repositoryKind(repository);

  return (
    <article
      className={styles.repositoryCard}
      data-repository-id={repository.id}
      data-repo-kind={kind}
    >
      <div className={styles.repoHeader}>
        <BookOpen size={19} aria-hidden="true" />
        <span className={styles.status}>
          {kind === "fork" ? "Fork" : kind === "archived" ? "Archived" : "Original"}
        </span>
      </div>
      <h3>
        <a
          className={styles.textLink}
          href={`https://github.com/upethalaksiluni/${encodeURIComponent(repository.name)}`}
        >
          {repository.name} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </h3>
      {repository.description && <p className={styles.description}>{repository.description}</p>}
      <div className={styles.repoMeta}>
        {repository.language && <span className={styles.languageTag}>{repository.language}</span>}
        <span>
          <Star size={15} aria-hidden="true" /> {repository.stars}{" "}
          {repository.stars === 1 ? "star" : "stars"}
        </span>
        <span>
          <GitFork size={15} aria-hidden="true" /> {repository.forks}{" "}
          {repository.forks === 1 ? "fork" : "forks"}
        </span>
      </div>
      <p className={styles.repoDate}>
        Updated <time dateTime={repository.updatedAt}>{repositoryDate(repository.updatedAt)}</time>
      </p>
    </article>
  );
}

function RepositoryGrid({ repositories }: { readonly repositories: readonly GitHubRepository[] }) {
  return (
    <div className={styles.repositoryGrid}>
      {repositories.map((repository) => (
        <RepositoryCard key={repository.id} repository={repository} />
      ))}
    </div>
  );
}

export function GitHubRepositoryExplorer({
  repositories,
}: {
  readonly repositories: readonly GitHubRepository[];
}) {
  const interactive = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const [filters, setFilters] = useState(initialFilters);
  const sorted = [...repositories].sort(compareRecent);
  const languageOptions = [
    ...new Set(
      repositories.flatMap((repository) => (repository.language ? [repository.language] : [])),
    ),
  ].sort((a, b) => a.localeCompare(b, "en"));

  const query = filters.query.trim().toLowerCase();
  const results = sorted.filter(
    (repository) =>
      (!query ||
        [repository.name, repository.description, repository.language].some((value) =>
          Boolean(value?.toLowerCase().includes(query)),
        )) &&
      (filters.status === "all" || repositoryKind(repository) === filters.status) &&
      (!filters.language || repository.language === filters.language),
  );

  if (filters.sort === "name") {
    results.sort((a, b) => a.name.localeCompare(b.name, "en") || a.id - b.id);
  } else if (filters.sort === "stars") {
    results.sort((a, b) => b.stars - a.stars || compareRecent(a, b));
  }

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const start = (page - 1) * PAGE_SIZE;

  return (
    <section
      className={styles.inventory}
      data-github-inventory
      aria-labelledby="repository-inventory"
    >
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="repository-inventory">Public repository inventory</h2>
          <p className={styles.muted}>Explore the full synchronized repository collection.</p>
        </div>
        <a href="https://github.com/upethalaksiluni?tab=repositories" className={styles.textLink}>
          Browse on GitHub <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>

      {interactive ? (
        <>
          <div className={styles.filters} role="group" aria-label="Repository filters">
            <label className={styles.searchField}>
              <span>
                <Search aria-hidden="true" size={16} /> Search repositories
              </span>
              <input
                type="search"
                placeholder="Name, description or technology"
                value={filters.query}
                onChange={(event) =>
                  setFilters((state) => ({ ...state, query: event.target.value, page: 1 }))
                }
              />
            </label>
            <label>
              <span>Repository status</span>
              <select
                value={filters.status}
                onChange={(event) =>
                  setFilters((state) => ({
                    ...state,
                    status: event.target.value as RepositoryStatus,
                    page: 1,
                  }))
                }
              >
                <option value="all">All repositories</option>
                <option value="original">Active original</option>
                <option value="fork">Forked</option>
                <option value="archived">Archived original</option>
              </select>
            </label>
            <label>
              <span>Primary language</span>
              <select
                value={filters.language}
                onChange={(event) =>
                  setFilters((state) => ({ ...state, language: event.target.value, page: 1 }))
                }
              >
                <option value="">All languages</option>
                {languageOptions.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Sort repositories</span>
              <select
                value={filters.sort}
                onChange={(event) =>
                  setFilters((state) => ({
                    ...state,
                    sort: event.target.value as SortOrder,
                    page: 1,
                  }))
                }
              >
                <option value="recent">Recently updated</option>
                <option value="name">Name: A–Z</option>
                <option value="stars">Most stars</option>
              </select>
            </label>
          </div>

          <div className={styles.resultBar}>
            <p aria-live="polite" data-github-result-count>
              {results.length > 0
                ? `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, results.length)} of ${results.length} repositories`
                : "No matching repositories"}
            </p>
            <button
              type="button"
              className={styles.control}
              onClick={() => setFilters(initialFilters)}
            >
              Reset filters
            </button>
          </div>

          {results.length > 0 ? (
            <>
              <RepositoryGrid repositories={results.slice(start, start + PAGE_SIZE)} />
              {pageCount > 1 && (
                <nav className={styles.pagination} aria-label="Repository pagination">
                  <button
                    type="button"
                    className={styles.control}
                    disabled={page === 1}
                    onClick={() => setFilters((state) => ({ ...state, page: page - 1 }))}
                  >
                    Previous page
                  </button>
                  <span aria-live="polite">
                    Page {page} of {pageCount}
                  </span>
                  <button
                    type="button"
                    className={styles.control}
                    disabled={page === pageCount}
                    onClick={() => setFilters((state) => ({ ...state, page: page + 1 }))}
                  >
                    Next page
                  </button>
                </nav>
              )}
            </>
          ) : (
            <p className={styles.empty}>Try another search or reset the filters.</p>
          )}
        </>
      ) : (
        <>
          <p className={styles.muted}>{sorted.length} public repositories in this snapshot.</p>
          <RepositoryGrid repositories={sorted.slice(0, PAGE_SIZE)} />
          {sorted.length > PAGE_SIZE && (
            <details className={styles.disclosure} data-github-more>
              <summary>Show all remaining repositories ({sorted.length - PAGE_SIZE})</summary>
              <RepositoryGrid repositories={sorted.slice(PAGE_SIZE)} />
            </details>
          )}
        </>
      )}
    </section>
  );
}
