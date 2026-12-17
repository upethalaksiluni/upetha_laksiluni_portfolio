import {
  DEFAULT_RESEARCH_FILTERS,
  RESEARCH_CATEGORIES,
  RESEARCH_CONFIG,
  RESEARCH_EVIDENCE_LABELS,
  RESEARCH_METHODOLOGY_LABELS,
  RESEARCH_SORT_OPTIONS,
  RESEARCH_STATUS_LABELS,
  RESEARCH_STATUS_ORDER,
  RESEARCH_TECHNOLOGY_LABELS,
  RESEARCH_TYPE_LABELS,
  RESEARCH_VALIDATION_LABELS,
} from "@/config/research.config";

import type {
  ResearchCatalogueStatistics,
  ResearchCategoryGroup,
  ResearchCategoryId,
  ResearchFilters,
  ResearchNavigation,
  ResearchSortOrder,
  ResearchStatus,
  ResearchTechnologyId,
  ResearchType,
} from "@/types/research";

import type { PublicResearchRecord } from "./research-publication";

/* PUBLIC DATA CONTRACTS */

export interface ResearchCategoryOption {
  readonly id: ResearchCategoryId;
  readonly name: string;
  readonly count: number;
}

export interface ResearchTechnologyOption {
  readonly id: ResearchTechnologyId;
  readonly name: string;
  readonly count: number;
}

export type PublicResearchCategoryGroup = Omit<ResearchCategoryGroup, "research"> & {
  readonly research: readonly PublicResearchRecord[];
};

export type PublicResearchNavigation = Omit<ResearchNavigation, "previous" | "next"> & {
  readonly previous?: PublicResearchRecord;
  readonly next?: PublicResearchRecord;
};

export interface ResearchPaginationResult {
  readonly items: readonly PublicResearchRecord[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly hasPreviousPage: boolean;
  readonly hasNextPage: boolean;
}

/* COMPARISON HELPERS */

function compareResearchTitles(first: PublicResearchRecord, second: PublicResearchRecord): number {
  return (
    first.title.localeCompare(second.title, "en", {
      sensitivity: "base",
    }) || first.id.localeCompare(second.id, "en")
  );
}

function compareResearchDisplayOrder(
  first: PublicResearchRecord,
  second: PublicResearchRecord,
): number {
  return first.displayOrder - second.displayOrder || compareResearchTitles(first, second);
}

function normalizeLimit(limit: number): number {
  if (!Number.isFinite(limit)) {
    return 0;
  }

  return Math.max(0, Math.floor(limit));
}

function getOrderedCategoryIds(): ResearchCategoryId[] {
  const categoryIds = Object.keys(RESEARCH_CATEGORIES) as ResearchCategoryId[];

  return categoryIds.sort(
    (first, second) =>
      RESEARCH_CATEGORIES[first].displayOrder - RESEARCH_CATEGORIES[second].displayOrder ||
      RESEARCH_CATEGORIES[first].name.localeCompare(RESEARCH_CATEGORIES[second].name, "en"),
  );
}

function getRecordCategories(record: PublicResearchRecord): ReadonlySet<ResearchCategoryId> {
  return new Set([record.category, ...record.secondaryCategories]);
}

/* CONFIGURATION ACCESS */

export function getResearchCategory(id: ResearchCategoryId) {
  return RESEARCH_CATEGORIES[id];
}

export function getResearchTypeLabel(type: ResearchType): string {
  return RESEARCH_TYPE_LABELS[type];
}

export function getResearchStatusLabel(status: ResearchStatus): string {
  return RESEARCH_STATUS_LABELS[status];
}

export function getResearchTechnologyLabel(id: ResearchTechnologyId): string {
  return RESEARCH_TECHNOLOGY_LABELS[id];
}

/* SEARCH NORMALISATION */

export function normalizeResearchSearch(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{Pd}_]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function normalizeBoundedQuery(value: string): string {
  const normalized = normalizeResearchSearch(value.slice(0, RESEARCH_CONFIG.searchMaxLength));

  return normalized.slice(0, RESEARCH_CONFIG.searchMaxLength).trim();
}

/* RUNTIME FILTER INPUT VALIDATION */

function isConfiguredKey<T extends object>(
  definitions: T,
  value: unknown,
): value is Extract<keyof T, string> {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(definitions, value);
}

function isResearchSortOrder(value: unknown): value is ResearchSortOrder {
  return typeof value === "string" && RESEARCH_SORT_OPTIONS.some((option) => option.id === value);
}

export function normalizeResearchFilters(input: unknown = {}): ResearchFilters {
  const values =
    input !== null && typeof input === "object" && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {};

  const read = (key: keyof ResearchFilters): unknown =>
    Object.prototype.hasOwnProperty.call(values, key) ? values[key] : undefined;

  const query = read("query");
  const category = read("category");
  const type = read("type");
  const status = read("status");
  const technology = read("technology");
  const sort = read("sort");
  const featuredOnly = read("featuredOnly");

  return {
    query:
      typeof query === "string"
        ? query.slice(0, RESEARCH_CONFIG.searchMaxLength)
        : DEFAULT_RESEARCH_FILTERS.query,

    category:
      category === "all" || isConfiguredKey(RESEARCH_CATEGORIES, category)
        ? category
        : DEFAULT_RESEARCH_FILTERS.category,

    type:
      type === "all" || isConfiguredKey(RESEARCH_TYPE_LABELS, type)
        ? type
        : DEFAULT_RESEARCH_FILTERS.type,

    status:
      status === "all" || isConfiguredKey(RESEARCH_STATUS_LABELS, status)
        ? status
        : DEFAULT_RESEARCH_FILTERS.status,

    technology:
      technology === "all" || isConfiguredKey(RESEARCH_TECHNOLOGY_LABELS, technology)
        ? technology
        : DEFAULT_RESEARCH_FILTERS.technology,

    sort: isResearchSortOrder(sort) ? sort : DEFAULT_RESEARCH_FILTERS.sort,

    featuredOnly:
      typeof featuredOnly === "boolean" ? featuredOnly : DEFAULT_RESEARCH_FILTERS.featuredOnly,
  };
}

/* PUBLIC RESEARCH SEARCH */

/*
 * This module accepts projected public records only.
 * It does not import internal research content.
 */

function createSearchableResearchText(record: PublicResearchRecord): string {
  const categories = [...getRecordCategories(record)].flatMap((category) => [
    category,
    getResearchCategory(category).name,
  ]);

  const technologies = record.technologies.flatMap((technology) => [
    technology.id,
    getResearchTechnologyLabel(technology.id),
    technology.description ?? "",
  ]);

  const methodologyLabel = record.methodology
    ? RESEARCH_METHODOLOGY_LABELS[record.methodology.approach]
    : "";

  return normalizeResearchSearch(
    [
      record.id,
      record.slug,
      record.title,
      record.shortTitle ?? "",
      record.subtitle ?? "",
      record.summary,
      record.description,
      record.type,
      getResearchTypeLabel(record.type),
      record.status,
      getResearchStatusLabel(record.status),
      RESEARCH_EVIDENCE_LABELS[record.verification],
      RESEARCH_VALIDATION_LABELS[record.validation],
      methodologyLabel,
      record.academicContext?.programme ?? "",
      record.academicContext?.moduleCode ?? "",
      record.academicContext?.moduleName ?? "",
      ...categories,
      ...technologies,
      ...record.seo.keywords,
    ].join(" "),
  );
}

function matchesNormalizedQuery(record: PublicResearchRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) {
    return true;
  }

  const searchableText = createSearchableResearchText(record);

  return normalizedQuery.split(" ").every((term) => searchableText.includes(term));
}

export function matchesResearchSearch(record: PublicResearchRecord, query: string): boolean {
  return matchesNormalizedQuery(record, normalizeBoundedQuery(query));
}

/* DATE SORTING */

/*
 * Recency uses recorded update date, followed by
 * research end or start date. Unknown dates are last.
 * No missing date precision is invented.
 */

function getResearchDate(record: PublicResearchRecord): string {
  return record.lastUpdated ?? record.period?.endDate ?? record.period?.startDate ?? "";
}

function compareResearchDates(first: PublicResearchRecord, second: PublicResearchRecord): number {
  const firstDate = getResearchDate(first);
  const secondDate = getResearchDate(second);

  if (firstDate === secondDate) {
    return 0;
  }

  if (!firstDate) {
    return 1;
  }

  if (!secondDate) {
    return -1;
  }

  return firstDate > secondDate ? -1 : 1;
}

/* RESEARCH SORTING */

export function sortResearch(
  records: readonly PublicResearchRecord[],
  sort: ResearchSortOrder = "featured",
): PublicResearchRecord[] {
  return [...records].sort((first, second) => {
    switch (sort) {
      case "alphabetical":
        return compareResearchTitles(first, second);

      case "newest": {
        const difference = compareResearchDates(first, second);

        if (difference !== 0) {
          return difference;
        }

        break;
      }

      case "category": {
        const difference =
          RESEARCH_CATEGORIES[first.category].displayOrder -
          RESEARCH_CATEGORIES[second.category].displayOrder;

        if (difference !== 0) {
          return difference;
        }

        break;
      }

      case "status": {
        const difference =
          RESEARCH_STATUS_ORDER[first.status] - RESEARCH_STATUS_ORDER[second.status];

        if (difference !== 0) {
          return difference;
        }

        break;
      }

      case "featured":
      default: {
        const difference = Number(second.featured) - Number(first.featured);

        if (difference !== 0) {
          return difference;
        }

        break;
      }
    }

    return compareResearchDisplayOrder(first, second);
  });
}

/* COMBINED RESEARCH FILTERING */

export function filterResearch(
  records: readonly PublicResearchRecord[],
  filters: Partial<ResearchFilters> = {},
): PublicResearchRecord[] {
  const resolvedFilters = normalizeResearchFilters(filters);

  const normalizedQuery = normalizeBoundedQuery(resolvedFilters.query);

  const filteredRecords = records.filter((record) => {
    const categoryMatches =
      resolvedFilters.category === "all" ||
      getRecordCategories(record).has(resolvedFilters.category);

    const typeMatches = resolvedFilters.type === "all" || record.type === resolvedFilters.type;

    const statusMatches =
      resolvedFilters.status === "all" || record.status === resolvedFilters.status;

    const technologyMatches =
      resolvedFilters.technology === "all" ||
      record.technologies.some((technology) => technology.id === resolvedFilters.technology);

    const featuredMatches = !resolvedFilters.featuredOnly || record.featured;

    return (
      categoryMatches &&
      typeMatches &&
      statusMatches &&
      technologyMatches &&
      featuredMatches &&
      matchesNormalizedQuery(record, normalizedQuery)
    );
  });

  return sortResearch(filteredRecords, resolvedFilters.sort);
}

/* FEATURED RESEARCH */

export function getFeaturedResearch(
  records: readonly PublicResearchRecord[],
  limit: number = RESEARCH_CONFIG.featuredLimit,
): PublicResearchRecord[] {
  return filterResearch(records, {
    featuredOnly: true,
    sort: "featured",
  }).slice(0, normalizeLimit(limit));
}

/* PRIMARY-CATEGORY GROUPING */

export function groupResearchByCategory(
  records: readonly PublicResearchRecord[],
): PublicResearchCategoryGroup[] {
  return getOrderedCategoryIds()
    .map((category): PublicResearchCategoryGroup => {
      const categoryRecords = records.filter((record) => record.category === category);

      return {
        category,
        research: sortResearch(categoryRecords),
        count: categoryRecords.length,
      };
    })
    .filter((group) => RESEARCH_CONFIG.showEmptyCategories || group.count > 0);
}

/* CATEGORY FILTER OPTIONS */

export function getResearchCategories(
  records: readonly PublicResearchRecord[],
): ResearchCategoryOption[] {
  return getOrderedCategoryIds()
    .map((category): ResearchCategoryOption => ({
      id: category,
      name: getResearchCategory(category).name,
      count: records.filter((record) => getRecordCategories(record).has(category)).length,
    }))
    .filter((category) => RESEARCH_CONFIG.showEmptyCategories || category.count > 0);
}

/* TECHNOLOGY FILTER OPTIONS */

export function getResearchTechnologies(
  records: readonly PublicResearchRecord[],
): ResearchTechnologyOption[] {
  const counts = new Map<ResearchTechnologyId, number>();

  for (const record of records) {
    const technologyIds = new Set(record.technologies.map((technology) => technology.id));

    for (const id of technologyIds) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([id, count]): ResearchTechnologyOption => ({
      id,
      name: getResearchTechnologyLabel(id),
      count,
    }))
    .sort(
      (first, second) =>
        first.name.localeCompare(second.name, "en", { sensitivity: "base" }) ||
        first.id.localeCompare(second.id, "en"),
    );
}

/* CATALOGUE STATISTICS */

function createCountRegistry<T extends string>(keys: readonly T[]): Record<T, number> {
  return Object.fromEntries(keys.map((key) => [key, 0])) as Record<T, number>;
}

export function getResearchCatalogueStatistics(
  records: readonly PublicResearchRecord[],
): ResearchCatalogueStatistics {
  const categories = new Set<ResearchCategoryId>();
  const technologies = new Set<ResearchTechnologyId>();

  const statusCounts = createCountRegistry(Object.keys(RESEARCH_STATUS_LABELS) as ResearchStatus[]);

  const typeCounts = createCountRegistry(Object.keys(RESEARCH_TYPE_LABELS) as ResearchType[]);

  let featuredResearch = 0;

  for (const record of records) {
    for (const category of getRecordCategories(record)) {
      categories.add(category);
    }

    for (const technology of record.technologies) {
      technologies.add(technology.id);
    }

    statusCounts[record.status] += 1;
    typeCounts[record.type] += 1;

    if (record.featured) {
      featuredResearch += 1;
    }
  }

  return {
    totalResearch: records.length,
    featuredResearch,
    totalCategories: categories.size,
    totalTechnologies: technologies.size,
    statusCounts,
    typeCounts,
  };
}

/* RELATED RESEARCH */

function countSharedIdentifiers<T extends string>(
  first: ReadonlySet<T>,
  second: ReadonlySet<T>,
): number {
  let count = 0;

  for (const id of second) {
    if (first.has(id)) {
      count += 1;
    }
  }

  return count;
}

function getResearchTechnologyIds(record: PublicResearchRecord): ReadonlySet<ResearchTechnologyId> {
  return new Set(record.technologies.map((technology) => technology.id));
}

function calculateResearchSimilarity(
  current: PublicResearchRecord,
  candidate: PublicResearchRecord,
): number {
  const sharedCategories = countSharedIdentifiers(
    getRecordCategories(current),
    getRecordCategories(candidate),
  );

  const sharedTechnologies = countSharedIdentifiers(
    getResearchTechnologyIds(current),
    getResearchTechnologyIds(candidate),
  );

  const sharedSkills = countSharedIdentifiers(
    new Set(current.relatedSkillIds),
    new Set(candidate.relatedSkillIds),
  );

  const sharedProjects = countSharedIdentifiers(
    new Set(current.relatedProjectIds),
    new Set(candidate.relatedProjectIds),
  );

  return sharedCategories * 3 + sharedTechnologies * 2 + sharedSkills + sharedProjects;
}

/*
 * Explicit outgoing links take priority, followed
 * by incoming relationships and thematic overlap.
 * These are navigation heuristics, not academic
 * similarity or scientific evidence scores.
 */

export function getRelatedResearch(
  records: readonly PublicResearchRecord[],
  currentResearchId: string,
  limit: number = RESEARCH_CONFIG.relatedResearchLimit,
): PublicResearchRecord[] {
  const current = records.find((record) => record.id === currentResearchId);

  if (!current) {
    return [];
  }

  return records
    .filter((record) => record.id !== current.id)
    .map((record) => ({
      record,
      explicitIndex: current.relatedResearchIds.indexOf(record.id),
      incomingRelationship: record.relatedResearchIds.includes(current.id),
      similarity: calculateResearchSimilarity(current, record),
    }))
    .filter((item) => item.explicitIndex >= 0 || item.incomingRelationship || item.similarity > 0)
    .sort((first, second) => {
      const firstExplicitOrder =
        first.explicitIndex >= 0 ? first.explicitIndex : Number.MAX_SAFE_INTEGER;

      const secondExplicitOrder =
        second.explicitIndex >= 0 ? second.explicitIndex : Number.MAX_SAFE_INTEGER;

      return (
        firstExplicitOrder - secondExplicitOrder ||
        Number(second.incomingRelationship) - Number(first.incomingRelationship) ||
        second.similarity - first.similarity ||
        compareResearchDisplayOrder(first.record, second.record)
      );
    })
    .slice(0, normalizeLimit(limit))
    .map((item) => item.record);
}

/* PREVIOUS AND NEXT NAVIGATION */

export function getResearchNavigation(
  records: readonly PublicResearchRecord[],
  currentResearchId: string,
): PublicResearchNavigation {
  const orderedRecords = sortResearch(records, "featured");

  const currentIndex = orderedRecords.findIndex((record) => record.id === currentResearchId);

  if (currentIndex < 0) {
    return {};
  }

  return {
    previous: currentIndex > 0 ? orderedRecords[currentIndex - 1] : undefined,

    next: currentIndex < orderedRecords.length - 1 ? orderedRecords[currentIndex + 1] : undefined,
  };
}

/* PAGINATION */

function normalizePositiveInteger(value: number, fallback: number): number {
  if (!Number.isFinite(value) || value < 1) {
    return fallback;
  }

  return Math.min(Math.floor(value), Number.MAX_SAFE_INTEGER);
}

/*
 * Paginate records after filtering and sorting.
 * Out-of-range requests are clamped.
 * Empty catalogues have zero available pages.
 */

export function paginateResearch(
  records: readonly PublicResearchRecord[],
  page: number = 1,
  pageSize: number = RESEARCH_CONFIG.researchPerPage,
): ResearchPaginationResult {
  const resolvedPageSize = normalizePositiveInteger(pageSize, RESEARCH_CONFIG.researchPerPage);

  const totalItems = records.length;

  const totalPages = Math.ceil(totalItems / resolvedPageSize);

  const resolvedPage = Math.min(normalizePositiveInteger(page, 1), Math.max(1, totalPages));

  const startIndex = (resolvedPage - 1) * resolvedPageSize;

  return {
    items: records.slice(startIndex, startIndex + resolvedPageSize),

    page: resolvedPage,

    pageSize: resolvedPageSize,

    totalItems,

    totalPages,

    hasPreviousPage: totalPages > 0 && resolvedPage > 1,

    hasNextPage: resolvedPage < totalPages,
  };
}
