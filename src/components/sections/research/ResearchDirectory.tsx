"use client";

import { PageIllustration } from "@/components/ui/PageIllustration";

import { useState, useSyncExternalStore } from "react";

import {
  DEFAULT_RESEARCH_FILTERS,
  RESEARCH_CONFIG,
  RESEARCH_SORT_OPTIONS,
} from "@/config/research.config";

import type { ResearchFilters } from "@/types/research";

import type { PublicResearchRecord } from "@/lib/research/research-publication";

import {
  filterResearch,
  getResearchCategories,
  getResearchStatusLabel,
  getResearchTechnologies,
  getResearchTypeLabel,
  normalizeResearchFilters,
  paginateResearch,
} from "@/lib/research/research-utils";

import { ResearchCard } from "./ResearchCard";

import styles from "./ResearchDirectory.module.css";

interface ResearchDirectoryProps {
  readonly research: readonly PublicResearchRecord[];
}

function subscribeToHydration(): () => void {
  return () => {};
}

function getClientHydrationSnapshot(): boolean {
  return true;
}

function getServerHydrationSnapshot(): boolean {
  return false;
}

export function ResearchDirectory({ research }: ResearchDirectoryProps) {
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  const [filters, setFilters] = useState<ResearchFilters>({
    ...DEFAULT_RESEARCH_FILTERS,
  });

  const [page, setPage] = useState(1);

  const categories = getResearchCategories(research);

  const technologies = getResearchTechnologies(research);

  const researchTypes = [...new Set(research.map((record) => record.type))].sort((first, second) =>
    getResearchTypeLabel(first).localeCompare(getResearchTypeLabel(second), "en"),
  );

  const statuses = [...new Set(research.map((record) => record.status))].sort((first, second) =>
    getResearchStatusLabel(first).localeCompare(getResearchStatusLabel(second), "en"),
  );

  const filteredResearch = filterResearch(research, filters);

  const pagination = paginateResearch(filteredResearch, page, RESEARCH_CONFIG.researchPerPage);

  const visibleResearch = isHydrated ? pagination.items : filteredResearch;

  const hasFilters =
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.type !== "all" ||
    filters.status !== "all" ||
    filters.technology !== "all" ||
    filters.featuredOnly ||
    filters.sort !== DEFAULT_RESEARCH_FILTERS.sort;

  const firstResult =
    filteredResearch.length === 0
      ? 0
      : isHydrated
        ? (pagination.page - 1) * pagination.pageSize + 1
        : 1;

  const lastResult = filteredResearch.length === 0 ? 0 : firstResult + visibleResearch.length - 1;

  function updateFilter(key: keyof ResearchFilters, value: string | boolean): void {
    if (!isHydrated) {
      return;
    }

    setFilters((previous) =>
      normalizeResearchFilters({
        ...previous,
        [key]: value,
      }),
    );

    setPage(1);
  }

  function clearFilters(): void {
    if (!isHydrated) {
      return;
    }

    setFilters({
      ...DEFAULT_RESEARCH_FILTERS,
    });

    setPage(1);
  }

  function changePage(nextPage: number): void {
    if (!isHydrated) {
      return;
    }

    setPage(Math.min(Math.max(nextPage, 1), Math.max(pagination.totalPages, 1)));
  }

  return (
    <div
      className={styles.directory}
      data-portfolio-section="research"
      data-research-directory
      data-hydrated={isHydrated ? "true" : "false"}
    >
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1>Research &amp; Innovation</h1>

          <p className={styles.introduction}>
            Academic and independent research exploring emerging technologies, information systems
            and human-centred engineering.
          </p>
        </div>
        <PageIllustration kind="research" />
      </header>

      <section
        id="research-catalogue"
        aria-labelledby="research-catalogue-title"
        className={styles.catalogue}
      >
        <h2 id="research-catalogue-title">Research catalogue</h2>

        {research.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No research studies published yet</h3>

            <p>
              Research studies will appear here after their content and supporting information have
              been reviewed and approved for publication.
            </p>
          </div>
        ) : (
          <>
            {!isHydrated && (
              <p className={styles.hydrationNotice}>
                Research information remains available without JavaScript. Enable JavaScript to use
                search, filters, sorting and pagination.
              </p>
            )}

            <div className={styles.toolbar} role="search" aria-label="Research catalogue filters">
              <label className={styles.field}>
                <span>Search research</span>

                <input
                  type="search"
                  value={filters.query}
                  placeholder="Search titles, topics or technologies..."
                  maxLength={RESEARCH_CONFIG.searchMaxLength}
                  disabled={!isHydrated}
                  onChange={(event) => updateFilter("query", event.target.value)}
                />
              </label>

              <div className={styles.filterGrid}>
                <label className={styles.field}>
                  <span>Category</span>

                  <select
                    value={filters.category}
                    disabled={!isHydrated}
                    onChange={(event) => updateFilter("category", event.target.value)}
                  >
                    <option value="all">All categories</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name} ({category.count})
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Research type</span>

                  <select
                    value={filters.type}
                    disabled={!isHydrated}
                    onChange={(event) => updateFilter("type", event.target.value)}
                  >
                    <option value="all">All research types</option>

                    {researchTypes.map((type) => (
                      <option key={type} value={type}>
                        {getResearchTypeLabel(type)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Research status</span>

                  <select
                    value={filters.status}
                    disabled={!isHydrated}
                    onChange={(event) => updateFilter("status", event.target.value)}
                  >
                    <option value="all">All statuses</option>

                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {getResearchStatusLabel(status)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Technology</span>

                  <select
                    value={filters.technology}
                    disabled={!isHydrated}
                    onChange={(event) => updateFilter("technology", event.target.value)}
                  >
                    <option value="all">All technologies</option>

                    {technologies.map((technology) => (
                      <option key={technology.id} value={technology.id}>
                        {technology.name} ({technology.count})
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Sort by</span>

                  <select
                    value={filters.sort}
                    disabled={!isHydrated}
                    onChange={(event) => updateFilter("sort", event.target.value)}
                  >
                    {RESEARCH_SORT_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className={styles.toolbarActions}>
                <label className={styles.checkboxField}>
                  <input
                    type="checkbox"
                    checked={filters.featuredOnly}
                    disabled={!isHydrated}
                    onChange={(event) => updateFilter("featuredOnly", event.target.checked)}
                  />

                  <span>Featured only</span>
                </label>

                <button
                  type="button"
                  className={styles.controlButton}
                  disabled={!isHydrated || !hasFilters}
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            </div>

            <p role="status" aria-live="polite" aria-atomic="true" className={styles.resultCount}>
              {filteredResearch.length === 0
                ? "0 research studies match your filters."
                : `Showing ${firstResult}–${lastResult} of ${filteredResearch.length} research ${
                    filteredResearch.length === 1 ? "study" : "studies"
                  }.`}
            </p>

            {visibleResearch.length === 0 ? (
              <div className={styles.emptyState}>
                <h3>No matching research</h3>

                <p>Try a different search term or clear your selected filters.</p>

                <button
                  type="button"
                  className={styles.controlButton}
                  disabled={!isHydrated}
                  onClick={clearFilters}
                >
                  Reset search
                </button>
              </div>
            ) : (
              <div className={styles.cardGrid} data-balanced-grid="research">
                {visibleResearch.map((record) => (
                  <ResearchCard key={record.id} research={record} />
                ))}
              </div>
            )}

            {isHydrated && pagination.totalPages > 1 && (
              <nav className={styles.pagination} aria-label="Research catalogue pagination">
                <button
                  type="button"
                  className={styles.controlButton}
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => changePage(pagination.page - 1)}
                >
                  Previous
                </button>

                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  className={styles.controlButton}
                  disabled={!pagination.hasNextPage}
                  onClick={() => changePage(pagination.page + 1)}
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
