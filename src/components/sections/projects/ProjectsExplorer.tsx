"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  FolderSearch,
  Star,
} from "lucide-react";

import {
  DEFAULT_PROJECT_FILTERS,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  PROJECT_TYPES,
  PROJECT_SORT_OPTIONS,
  PROJECTS_CONFIG,
} from "@/config/projects.config";

import {
  filterProjects,
  getPublicProjects,
  getProjectTechnologies,
} from "@/lib/projects/project-utils";

import type { ProfessionalProject, ProjectFilters } from "@/types/project";

import { ProjectCard } from "./ProjectCard";

import styles from "./ProjectsExplorer.module.css";

type ProjectView = "grid" | "list";

interface ProjectsExplorerProps {
  readonly projects: readonly ProfessionalProject[];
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

export function ProjectsExplorer({ projects }: ProjectsExplorerProps) {
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  const [filters, setFilters] = useState<ProjectFilters>({
    ...DEFAULT_PROJECT_FILTERS,
  });

  const [view, setView] = useState<ProjectView>("grid");

  const [page, setPage] = useState(1);

  const [showAdvanced, setShowAdvanced] = useState(false);

  const publicProjects = useMemo(() => getPublicProjects(projects), [projects]);

  const categories = useMemo(
    () =>
      PROJECT_CATEGORIES.map((category) => ({
        ...category,

        count: publicProjects.filter(
          (project) =>
            project.category === category.id || project.secondaryCategories.includes(category.id),
        ).length,
      })).filter((category) => PROJECTS_CONFIG.showEmptyCategories || category.count > 0),
    [publicProjects],
  );

  const statuses = useMemo(
    () =>
      PROJECT_STATUSES.filter((status) =>
        publicProjects.some((project) => project.status === status.id),
      ),
    [publicProjects],
  );

  const projectTypes = useMemo(
    () =>
      PROJECT_TYPES.filter((type) => publicProjects.some((project) => project.type === type.id)),
    [publicProjects],
  );

  const technologies = useMemo(() => getProjectTechnologies(publicProjects), [publicProjects]);

  const filteredProjects = useMemo(
    () =>
      filterProjects(publicProjects, filters).filter(
        (project) =>
          filters.technology === "all" ||
          project.technologies.some(
            (technology) =>
              technology.status === "implemented" &&
              technology.id.normalize("NFKC").toLowerCase().trim() ===
                filters.technology.normalize("NFKC").toLowerCase().trim(),
          ),
      ),
    [publicProjects, filters],
  );

  const pageSize = PROJECTS_CONFIG.projectsPerPage;

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));

  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const startIndex = (currentPage - 1) * pageSize;

  const visibleProjects = isHydrated
    ? filteredProjects.slice(startIndex, startIndex + pageSize)
    : filteredProjects;

  const firstResult = filteredProjects.length === 0 ? 0 : startIndex + 1;

  const lastResult = isHydrated
    ? Math.min(startIndex + pageSize, filteredProjects.length)
    : filteredProjects.length;

  const activeFilterCount = [
    filters.query.trim() !== "",
    filters.category !== "all",
    filters.status !== "all",
    filters.technology !== "all",
    filters.type !== "all",
    filters.featuredOnly,
  ].filter(Boolean).length;

  const hasChanges = activeFilterCount > 0 || filters.sort !== DEFAULT_PROJECT_FILTERS.sort;

  function updateFilter<Key extends keyof ProjectFilters>(
    key: Key,
    value: ProjectFilters[Key],
  ): void {
    if (!isHydrated) {
      return;
    }

    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPage(1);
  }

  function clearFilters(): void {
    if (!isHydrated) {
      return;
    }

    setFilters({
      ...DEFAULT_PROJECT_FILTERS,
    });

    setPage(1);
  }

  function changePage(nextPage: number): void {
    if (!isHydrated) {
      return;
    }

    setPage(Math.min(Math.max(nextPage, 1), totalPages));
  }

  function changeView(nextView: ProjectView): void {
    if (!isHydrated) {
      return;
    }

    setView(nextView);
  }

  function toggleAdvancedFilters(): void {
    if (!isHydrated) {
      return;
    }

    setShowAdvanced((previous) => !previous);
  }

  return (
    <section
      id="project-catalogue"
      className={styles.explorer}
      aria-labelledby="project-explorer-title"
      data-project-explorer
      data-hydrated={isHydrated ? "true" : "false"}
    >
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Project catalogue</p>

        <h2 id="project-explorer-title">Explore my projects</h2>

        <p className={styles.description}>
          Discover software engineering projects, intelligent applications, automation systems and
          technical implementations across different engineering domains.
        </p>
      </header>

      {!isHydrated && (
        <p className={styles.description} data-project-hydration-notice>
          Project information remains available while interactive controls are unavailable. Enable
          JavaScript to use search, filters, sorting and pagination.
        </p>
      )}

      <div className={styles.toolbar} role="search" aria-label="Project catalogue filters">
        <div className={styles.searchRow}>
          <label className={styles.searchField}>
            <Search size={20} aria-hidden="true" />

            <span className={styles.visuallyHidden}>Search projects or technologies</span>

            <input
              type="search"
              value={filters.query}
              maxLength={PROJECTS_CONFIG.searchMaxLength}
              placeholder="Search projects or technologies..."
              disabled={!isHydrated}
              onChange={(event) => updateFilter("query", event.target.value)}
              data-project-search
            />
          </label>

          <button
            type="button"
            className={styles.controlButton}
            aria-expanded={showAdvanced}
            aria-controls="project-advanced-filters"
            disabled={!isHydrated}
            onClick={toggleAdvancedFilters}
          >
            <SlidersHorizontal size={18} aria-hidden="true" />

            <span>Filters</span>

            {activeFilterCount > 0 && (
              <span className={styles.filterCount}>{activeFilterCount}</span>
            )}
          </button>
        </div>

        <div className={styles.categories} role="group" aria-label="Project categories">
          <button
            type="button"
            className={styles.categoryButton}
            aria-pressed={filters.category === "all"}
            disabled={!isHydrated}
            onClick={() => updateFilter("category", "all")}
            data-project-category="all"
          >
            All projects
            <span className={styles.categoryCount}>{publicProjects.length}</span>
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={styles.categoryButton}
              aria-pressed={filters.category === category.id}
              disabled={!isHydrated}
              onClick={() => updateFilter("category", category.id)}
              data-project-category={category.id}
            >
              {category.name}

              <span className={styles.categoryCount}>{category.count}</span>
            </button>
          ))}
        </div>

        <div
          id="project-advanced-filters"
          className={styles.advancedFilters}
          hidden={!showAdvanced}
        >
          <label className={styles.selectField}>
            <span>Project status</span>

            <select
              value={filters.status}
              disabled={!isHydrated}
              onChange={(event) =>
                updateFilter("status", event.target.value as ProjectFilters["status"])
              }
              data-project-status-filter
            >
              <option value="all">All statuses</option>

              {statuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.selectField}>
            <span>Technology</span>

            <select
              value={filters.technology}
              disabled={!isHydrated}
              onChange={(event) => updateFilter("technology", event.target.value)}
              data-project-technology-filter
            >
              <option value="all">All technologies</option>

              {technologies.map((technology) => (
                <option key={technology.id} value={technology.id}>
                  {technology.name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.selectField}>
            <span>Project type</span>

            <select
              value={filters.type}
              disabled={!isHydrated}
              onChange={(event) =>
                updateFilter("type", event.target.value as ProjectFilters["type"])
              }
              data-project-type-filter
            >
              <option value="all">All project types</option>

              {projectTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.checkboxField}>
            <input
              type="checkbox"
              checked={filters.featuredOnly}
              disabled={!isHydrated}
              onChange={(event) => updateFilter("featuredOnly", event.target.checked)}
              data-project-featured-filter
            />

            <Star size={17} aria-hidden="true" />

            <span>Featured projects only</span>
          </label>
        </div>

        <div className={styles.toolbarFooter}>
          <p
            className={styles.resultCount}
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-project-result-count
          >
            <strong>{filteredProjects.length}</strong>

            {" of "}

            {publicProjects.length}

            {" projects"}
          </p>

          <div className={styles.viewControls}>
            <label className={styles.sortField}>
              <span>Sort by</span>

              <select
                value={filters.sort}
                disabled={!isHydrated}
                onChange={(event) =>
                  updateFilter("sort", event.target.value as ProjectFilters["sort"])
                }
                data-project-sort
              >
                {PROJECT_SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className={styles.viewToggle} role="group" aria-label="Project display mode">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                disabled={!isHydrated}
                onClick={() => changeView("grid")}
                data-project-view="grid"
              >
                <LayoutGrid size={19} aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="List view"
                aria-pressed={view === "list"}
                disabled={!isHydrated}
                onClick={() => changeView("list")}
                data-project-view="list"
              >
                <List size={21} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className={styles.clearButton}
              disabled={!isHydrated || !hasChanges}
              onClick={clearFilters}
              data-project-clear-filters
            >
              <RotateCcw size={16} aria-hidden="true" />
              Clear filters
            </button>
          </div>
        </div>
      </div>

      {visibleProjects.length > 0 ? (
        <>
          <div
            className={styles.results}
            data-project-results
            data-view={view}
            data-balanced-grid={view === "grid" ? "project" : undefined}
          >
            {visibleProjects.map((project) => (
              <div key={project.id} className={styles.resultItem} data-project-result={project.id}>
                <ProjectCard project={project} />
              </div>
            ))}
          </div>

          <nav className={styles.pagination} aria-label="Project catalogue pagination">
            <p className={styles.paginationSummary}>
              Showing {firstResult}&ndash;{lastResult} of {filteredProjects.length} projects
            </p>

            <div className={styles.paginationControls}>
              <button
                type="button"
                className={styles.pageButton}
                aria-label="Previous project page"
                disabled={!isHydrated || currentPage === 1}
                onClick={() => changePage(currentPage - 1)}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>

              <span className={styles.pageIndicator} aria-live="polite" data-project-page>
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                className={styles.pageButton}
                aria-label="Next project page"
                disabled={!isHydrated || currentPage === totalPages}
                onClick={() => changePage(currentPage + 1)}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </nav>
        </>
      ) : (
        <div className={styles.emptyState} data-project-empty-state>
          <span className={styles.emptyIcon} aria-hidden="true">
            <FolderSearch size={38} />
          </span>

          <h3>
            {publicProjects.length === 0 ? "Projects are being prepared" : "No matching projects"}
          </h3>

          <p>
            {publicProjects.length === 0
              ? "Project information will be published when it is ready."
              : "Try another search term or adjust your filters to find relevant projects."}
          </p>

          {publicProjects.length > 0 && (
            <button
              type="button"
              className={styles.clearButton}
              disabled={!isHydrated}
              onClick={clearFilters}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}
